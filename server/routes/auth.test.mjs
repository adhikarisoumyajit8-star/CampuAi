import { beforeEach, describe, expect, it, vi } from "vitest";
import { hashPassword } from "../utils/auth.mjs";

const { getDbMock } = vi.hoisted(() => ({
  getDbMock: vi.fn(),
}));

vi.mock("../database/postgres.mjs", () => ({
  getDb: getDbMock,
}));

import { handleAuth } from "./auth.mjs";
import { getPendingRequests } from "../services/approvalService.mjs";

function createDb({ users = [], registrations = [] } = {}) {
  const collections = {
    users,
    registration_requests: registrations,
  };

  const collectionApi = Object.fromEntries(
    Object.entries(collections).map(([name, documents]) => [
      name,
      {
        findOne: vi.fn(async (filter) =>
          documents.find((document) =>
            Object.entries(filter).every(
              ([key, value]) => document[key] === value
            )
          ) ?? null
        ),
        find: vi.fn(() => ({
          toArray: async () => documents,
        })),
        insertOne: vi.fn(async (document) => {
          documents.push(document);
          return { acknowledged: true };
        }),
        updateOne: vi.fn(async () => ({
          matchedCount: 0,
          modifiedCount: 0,
        })),
      },
    ])
  );

  return {
    collection(name) {
      return collectionApi[name];
    },
  };
}

function makeRequest(method, body = {}) {
  return {
    method,
    headers: {},
    async *[Symbol.asyncIterator]() {
      yield Buffer.from(JSON.stringify(body));
    },
  };
}

function makeResponse() {
  return {
    status: null,
    headers: null,
    body: null,
    writeHead(status, headers) {
      this.status = status;
      this.headers = headers;
    },
    end(body) {
      this.body = body;
    },
  };
}

describe("authentication routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("normalizes login email before looking up an active user", async () => {
    const user = {
      id: "student-1",
      email: "student@example.com",
      password_hash: await hashPassword("StudentPass123!"),
      roles: ["student"],
      status: "active",
      profile: { full_name: "Test Student" },
    };
    const db = createDb({ users: [user] });
    getDbMock.mockResolvedValue(db);
    const response = makeResponse();

    await handleAuth(
      makeRequest("POST", {
        email: "  STUDENT@EXAMPLE.COM ",
        password: "StudentPass123!",
        role: "student",
      }),
      response,
      ["api", "auth", "login"]
    );

    expect(response.status).toBe(200);
    expect(JSON.parse(response.body).session.user.email).toBe(
      "student@example.com"
    );
  });

  it("tells pending registrants their account awaits approval", async () => {
    const db = createDb({
      registrations: [
        {
          email: "new.student@example.com",
          status: "pending",
        },
      ],
    });
    getDbMock.mockResolvedValue(db);
    const response = makeResponse();

    await handleAuth(
      makeRequest("POST", {
        email: "new.student@example.com",
        password: "StudentPass123!",
        role: "student",
      }),
      response,
      ["api", "auth", "login"]
    );

    expect(response.status).toBe(403);
    expect(JSON.parse(response.body).error).toMatch(/awaiting approval/i);
  });

  it("normalizes email before creating registration requests", async () => {
    const db = createDb();
    getDbMock.mockResolvedValue(db);
    const response = makeResponse();

    await handleAuth(
      makeRequest("POST", {
        email: "  NEW.STUDENT@EXAMPLE.COM ",
        password: "StudentPass123!",
        fullName: "New Student",
        role: "student",
      }),
      response,
      ["api", "auth", "signup"]
    );

    const savedRequest = db.collection("registration_requests").insertOne
      .mock.calls[0][0];
    expect(response.status).toBe(201);
    expect(savedRequest.email).toBe("new.student@example.com");
  });

  it("does not allow unauthenticated password resets", async () => {
    const db = createDb();
    getDbMock.mockResolvedValue(db);
    const response = makeResponse();

    await handleAuth(
      makeRequest("POST", {
        email: "student@example.com",
        password: "NewPassword123!",
      }),
      response,
      ["api", "auth", "forgot-password"]
    );

    expect(response.status).toBe(503);
    expect(db.collection("users").updateOne).not.toHaveBeenCalled();
  });

  it("omits password hashes from pending registration data", async () => {
    const db = createDb({
      registrations: [
        {
          id: "registration-1",
          email: "new.student@example.com",
          status: "pending",
          password_hash: "sensitive-hash",
        },
      ],
    });
    getDbMock.mockResolvedValue(db);

    const requests = await getPendingRequests();

    expect(requests).toEqual([
      {
        id: "registration-1",
        email: "new.student@example.com",
        status: "pending",
      },
    ]);
  });
});
