import { randomUUID } from "node:crypto";
import { Pool } from "pg";

import { DATABASE_URL } from "../config/env.mjs";

const TABLE = "campusiq_records";

const COLLECTIONS = new Set([
  "users",
  "registration_requests",
  "departments",
  "students",
  "faculty",
  "courses",
  "attendance",
  "complaints",
  "notices",
  "events",
  "chatbot_logs",
]);

let pool;
let initialization;

function getPool() {
  if (!DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is not set. Add your Neon PostgreSQL connection string to .env."
    );
  }

  if (!pool) {
    pool = new Pool({
      connectionString: DATABASE_URL,
      max: 10,
      connectionTimeoutMillis: 10000,
    });

    pool.on("error", (error) => {
      console.error("Unexpected PostgreSQL pool error:", error);
    });
  }

  return pool;
}

function compileFilter(filter, values) {
  const clauses = [];

  for (const [field, expected] of Object.entries(filter || {})) {
    if (field === "$or" || field === "$and") {
      if (!Array.isArray(expected)) {
        throw new Error(`${field} filter must be an array.`);
      }

      const operator = field === "$or" ? "OR" : "AND";
      const children = expected.map((item) =>
        compileFilter(item, values)
      );

      clauses.push(
        children.length
          ? `(${children.join(` ${operator} `)})`
          : field === "$or"
            ? "FALSE"
            : "TRUE"
      );
      continue;
    }

    const fieldParameter = values.push(field);

    if (
      expected &&
      typeof expected === "object" &&
      !Array.isArray(expected) &&
      Object.hasOwn(expected, "$in")
    ) {
      const candidates = expected.$in;

      if (!Array.isArray(candidates)) {
        throw new Error("$in filter must be an array.");
      }

      const valueParameter = values.push(
        candidates.map(String)
      );

      clauses.push(
        `(data ->> $${fieldParameter}::text) = ANY($${valueParameter}::text[])`
      );
      continue;
    }

    if (expected === null) {
      clauses.push(
        `(data ->> $${fieldParameter}::text) IS NULL`
      );
      continue;
    }

    if (typeof expected === "object") {
      const valueParameter = values.push(
        JSON.stringify(expected)
      );

      clauses.push(
        `(data -> $${fieldParameter}::text) = $${valueParameter}::jsonb`
      );
      continue;
    }

    const valueParameter = values.push(String(expected));
    clauses.push(
      `(data ->> $${fieldParameter}::text) = $${valueParameter}::text`
    );
  }

  return clauses.length
    ? clauses.join(" AND ")
    : "TRUE";
}

function normalizeError(error) {
  if (error?.code === "23505") {
    error.code = 11000;
  }

  throw error;
}

function setPath(document, path, value) {
  const parts = path.split(".");

  if (
    parts.some((part) =>
      ["__proto__", "prototype", "constructor"].includes(part)
    )
  ) {
    throw new Error("Unsafe update path.");
  }

  let current = document;

  for (const part of parts.slice(0, -1)) {
    if (
      !current[part] ||
      typeof current[part] !== "object" ||
      Array.isArray(current[part])
    ) {
      current[part] = {};
    }

    current = current[part];
  }

  current[parts[parts.length - 1]] = value;
}

function applySet(document, fields = {}) {
  for (const [field, value] of Object.entries(fields)) {
    setPath(document, field, value);
  }

  return document;
}

function upsertBase(filter = {}) {
  const document = {};

  for (const [field, value] of Object.entries(filter)) {
    if (field.startsWith("$")) continue;
    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value)
    ) {
      continue;
    }

    setPath(document, field, value);
  }

  return document;
}

function createCursor(name, filter = {}) {
  let sortFields = {};
  let maximum = 0;

  const cursor = {
    sort(fields = {}) {
      sortFields = fields;
      return cursor;
    },

    limit(value) {
      maximum = Number(value) || 0;
      return cursor;
    },

    async toArray() {
      const values = [name];
      const where = compileFilter(filter, values);
      const orderBy = [];

      for (const [field, direction] of Object.entries(sortFields)) {
        const fieldParameter = values.push(field);
        orderBy.push(
          `(data -> $${fieldParameter}::text) ${
            direction === -1 ? "DESC" : "ASC"
          }`
        );
      }

      let sql =
        `SELECT data FROM ${TABLE} ` +
        `WHERE collection = $1 AND ${where}`;

      if (orderBy.length) {
        sql += ` ORDER BY ${orderBy.join(", ")}`;
      }

      if (maximum > 0) {
        const limitParameter = values.push(maximum);
        sql += ` LIMIT $${limitParameter}`;
      }

      const result = await getPool().query(sql, values);
      return result.rows.map((row) => row.data);
    },
  };

  return cursor;
}

const database = {
  collection(name) {
    if (!COLLECTIONS.has(name)) {
      throw new Error(`Unknown collection: ${name}`);
    }

    return {
      find(filter = {}) {
        return createCursor(name, filter);
      },

      async findOne(filter = {}) {
        const values = [name];
        const where = compileFilter(filter, values);
        const result = await getPool().query(
          `SELECT data FROM ${TABLE} ` +
            `WHERE collection = $1 AND ${where} LIMIT 1`,
          values
        );

        return result.rows[0]?.data ?? null;
      },

      async countDocuments(filter = {}) {
        const values = [name];
        const where = compileFilter(filter, values);
        const result = await getPool().query(
          `SELECT COUNT(*)::int AS count FROM ${TABLE} ` +
            `WHERE collection = $1 AND ${where}`,
          values
        );

        return result.rows[0].count;
      },

      async insertOne(document) {
        const record = {
          ...document,
          id: String(document.id || randomUUID()),
        };

        try {
          await getPool().query(
            `INSERT INTO ${TABLE} (collection, id, data) ` +
              `VALUES ($1, $2, $3::jsonb)`,
            [name, record.id, JSON.stringify(record)]
          );
        } catch (error) {
          normalizeError(error);
        }

        return {
          acknowledged: true,
          insertedId: record.id,
        };
      },

      async insertMany(documents) {
        const client = await getPool().connect();

        try {
          await client.query("BEGIN");

          for (const document of documents) {
            const record = {
              ...document,
              id: String(document.id || randomUUID()),
            };

            await client.query(
              `INSERT INTO ${TABLE} (collection, id, data) ` +
                `VALUES ($1, $2, $3::jsonb)`,
              [name, record.id, JSON.stringify(record)]
            );
          }

          await client.query("COMMIT");
        } catch (error) {
          await client.query("ROLLBACK");
          normalizeError(error);
        } finally {
          client.release();
        }

        return {
          acknowledged: true,
          insertedCount: documents.length,
        };
      },

      async updateOne(filter, update, options = {}) {
        const client = await getPool().connect();

        try {
          await client.query("BEGIN");

          const values = [name];
          const where = compileFilter(filter, values);
          const result = await client.query(
            `SELECT id, data FROM ${TABLE} ` +
              `WHERE collection = $1 AND ${where} LIMIT 1 FOR UPDATE`,
            values
          );

          if (result.rows.length) {
            const row = result.rows[0];
            const updated = applySet(
              structuredClone(row.data),
              update.$set
            );
            updated.id = row.id;

            const modified =
              JSON.stringify(updated) !==
              JSON.stringify(row.data);

            if (modified) {
              await client.query(
                `UPDATE ${TABLE} SET data = $1::jsonb ` +
                  `WHERE collection = $2 AND id = $3`,
                [JSON.stringify(updated), name, row.id]
              );
            }

            await client.query("COMMIT");
            return {
              acknowledged: true,
              matchedCount: 1,
              modifiedCount: modified ? 1 : 0,
              upsertedCount: 0,
            };
          }

          if (!options.upsert) {
            await client.query("COMMIT");
            return {
              acknowledged: true,
              matchedCount: 0,
              modifiedCount: 0,
              upsertedCount: 0,
            };
          }

          const inserted = upsertBase(filter);
          applySet(inserted, update.$setOnInsert);
          applySet(inserted, update.$set);
          inserted.id = String(inserted.id || randomUUID());

          await client.query(
            `INSERT INTO ${TABLE} (collection, id, data) ` +
              `VALUES ($1, $2, $3::jsonb)`,
            [name, inserted.id, JSON.stringify(inserted)]
          );

          await client.query("COMMIT");
          return {
            acknowledged: true,
            matchedCount: 0,
            modifiedCount: 0,
            upsertedCount: 1,
            upsertedId: inserted.id,
          };
        } catch (error) {
          await client.query("ROLLBACK");
          normalizeError(error);
        } finally {
          client.release();
        }
      },

      async deleteOne(filter = {}) {
        const values = [name];
        const where = compileFilter(filter, values);
        const result = await getPool().query(
          `DELETE FROM ${TABLE} ` +
            `WHERE ctid IN (` +
            `SELECT ctid FROM ${TABLE} ` +
            `WHERE collection = $1 AND ${where} LIMIT 1` +
            `) RETURNING id`,
          values
        );

        return {
          acknowledged: true,
          deletedCount: result.rowCount,
        };
      },
    };
  },
};

async function initializeDatabase(dbPool) {
  await dbPool.query(`
    CREATE TABLE IF NOT EXISTS ${TABLE} (
      collection text NOT NULL,
      id text NOT NULL,
      data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
      PRIMARY KEY (collection, id)
    )
  `);

  await dbPool.query(
    `CREATE INDEX IF NOT EXISTS campusiq_records_collection_idx ` +
      `ON ${TABLE} (collection)`
  );

  const indexes = [
    ["users_email", "users", "email"],
    ["departments_code", "departments", "code"],
    ["students_student_id", "students", "student_id"],
    ["faculty_faculty_id", "faculty", "faculty_id"],
    ["courses_course_code", "courses", "course_code"],
  ];

  for (const [index, collection, field] of indexes) {
    await dbPool.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS campusiq_${index}_unique ` +
        `ON ${TABLE} ((data ->> '${field}')) ` +
        `WHERE collection = '${collection}' ` +
        `AND data ->> '${field}' IS NOT NULL`
    );
  }

  const result = await dbPool.query(
    `SELECT COUNT(*)::int AS count FROM ${TABLE} ` +
      `WHERE collection = 'departments'`
  );

  if (result.rows[0].count === 0) {
    const now = new Date().toISOString();
    const departments = [
      {
        id: randomUUID(),
        name: "Computer Science",
        code: "CSE",
        head_name: null,
        created_at: now,
      },
      {
        id: randomUUID(),
        name: "Electronics",
        code: "ECE",
        head_name: null,
        created_at: now,
      },
      {
        id: randomUUID(),
        name: "Mechanical",
        code: "ME",
        head_name: null,
        created_at: now,
      },
      {
        id: randomUUID(),
        name: "Civil",
        code: "CE",
        head_name: null,
        created_at: now,
      },
    ];

    for (const department of departments) {
      await dbPool.query(
        `INSERT INTO ${TABLE} (collection, id, data) ` +
          `VALUES ('departments', $1, $2::jsonb)`,
        [department.id, JSON.stringify(department)]
      );
    }
  }
}

export async function getDb() {
  const dbPool = getPool();

  if (!initialization) {
    initialization = initializeDatabase(dbPool).catch((error) => {
      initialization = undefined;
      throw error;
    });
  }

  await initialization;
  return database;
}

export async function pingDb() {
  await getDb();
  await getPool().query("SELECT 1");
}

export async function closeDb() {
  if (!pool) return;

  const currentPool = pool;
  pool = undefined;
  initialization = undefined;
  await currentPool.end();
}
