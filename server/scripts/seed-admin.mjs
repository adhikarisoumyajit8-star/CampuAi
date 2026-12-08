import { randomUUID } from "node:crypto";

import {
  closeDb,
  getDb,
} from "../database/postgres.mjs";
import { hashPassword } from "../utils/auth.mjs";

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const fullName = process.env.ADMIN_NAME?.trim() || "CampusIQ Admin";

  if (!email || !email.includes("@")) {
    throw new Error("Set a valid ADMIN_EMAIL before running this script.");
  }

  if (email.endsWith("@campusiq.demo")) {
    throw new Error("Use a real admin email address.");
  }

  if (password.length < 12) {
    throw new Error(
      "ADMIN_PASSWORD must be at least 12 characters."
    );
  }

  const db = await getDb();
  const users = db.collection("users");
  const existing = await users.findOne({ email });
  const now = new Date().toISOString();
  const passwordHash = await hashPassword(password);

  if (existing) {
    const roles = [...new Set([...(existing.roles || []), "admin"])];

    await users.updateOne(
      { id: existing.id },
      {
        $set: {
          password_hash: passwordHash,
          roles,
          status: "active",
          "profile.full_name":
            fullName || existing.profile?.full_name || "CampusIQ Admin",
          updated_at: now,
        },
      }
    );
  } else {
    await users.insertOne({
      id: randomUUID(),
      email,
      password_hash: passwordHash,
      roles: ["admin"],
      status: "active",
      profile: {
        full_name: fullName,
        avatar_url: null,
        phone: null,
      },
      created_at: now,
      updated_at: now,
    });
  }

  console.log(`Production admin account is ready for ${email}.`);
}

try {
  await seedAdmin();
} catch (error) {
  console.error("Failed to prepare the production admin account:", error);
  process.exitCode = 1;
} finally {
  await closeDb();
}
