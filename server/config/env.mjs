import { readFileSync } from "node:fs";
import { resolve } from "node:path";

loadEnv();

const NODE_ENV = process.env.NODE_ENV || "development";
const PORT = Number(
  process.env.PORT ||
  process.env.API_PORT ||
  4000
);
const DATABASE_URL = process.env.DATABASE_URL;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const configuredAuthSecret = process.env.AUTH_SECRET;
const AUTH_SECRET =
  configuredAuthSecret ||
  "replace-this-secret-before-production";
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;
const configuredOrigins = (
  process.env.CLIENT_ORIGINS ||
  process.env.CLIENT_ORIGIN ||
  ""
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)
  .map((origin) => new URL(origin).origin);
const CLIENT_ORIGINS =
  configuredOrigins.length > 0
    ? configuredOrigins
    : NODE_ENV === "production"
      ? []
      : [
          "http://localhost:8080",
          "http://127.0.0.1:8080",
        ];
const UPLOAD_DIR = resolve(
  process.env.UPLOAD_DIR || "uploads"
);
const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME;
const r2Configuration = [
  R2_ACCOUNT_ID,
  R2_ACCESS_KEY_ID,
  R2_SECRET_ACCESS_KEY,
  R2_BUCKET_NAME,
];
const R2_CONFIGURED = r2Configuration.every(Boolean);

if (r2Configuration.some(Boolean) && !R2_CONFIGURED) {
  throw new Error(
    "R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_BUCKET_NAME must all be configured."
  );
}

if (NODE_ENV === "production") {
  if (!DATABASE_URL) {
    throw new Error("DATABASE_URL is required in production.");
  }

  if (!configuredAuthSecret || configuredAuthSecret.length < 32) {
    throw new Error(
      "AUTH_SECRET must be set to at least 32 characters in production."
    );
  }

  if (CLIENT_ORIGINS.length === 0) {
    throw new Error(
      "Set CLIENT_ORIGINS to the allowed frontend origin(s) in production."
    );
  }

  if (!R2_CONFIGURED) {
    throw new Error(
      "Cloudflare R2 credentials are required for production uploads."
    );
  }
}

function loadEnv() {
  try {
    const env = readFileSync(".env", "utf8");

    for (const line of env.split(/\r?\n/)) {
      const trimmed = line.trim();

      if (!trimmed || trimmed.startsWith("#")) continue;

      const separator = trimmed.indexOf("=");

      if (separator === -1) continue;

      const key = trimmed.slice(0, separator).trim();

      const value = trimmed
        .slice(separator + 1)
        .trim()
        .replace(/^["']|["']$/g, "");

      if (!(key in process.env))
        process.env[key] = value;
    }
  } catch {
    // Ignore if .env doesn't exist
  }
}


export {
  NODE_ENV,
  PORT,
  DATABASE_URL,
  GEMINI_API_KEY,
  AUTH_SECRET,
  TOKEN_TTL_SECONDS,
  CLIENT_ORIGINS,
  UPLOAD_DIR,
  R2_ACCOUNT_ID,
  R2_ACCESS_KEY_ID,
  R2_SECRET_ACCESS_KEY,
  R2_BUCKET_NAME,
  R2_CONFIGURED,
};