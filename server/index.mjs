import { createServer } from "node:http";
import fs from "node:fs";
import path from "node:path";
import { handleAnalytics } from "./routes/analytics.mjs";

import {
  handleUpload,
} from "./routes/upload.mjs";

import {
  PORT,
  DATABASE_URL,
  GEMINI_API_KEY,
  NODE_ENV,
} from "./config/env.mjs";

import { pingDb } from "./database/postgres.mjs";

import {
  applyCors,
  send,
  sendError,
} from "./utils/response.mjs";
import { uploadDir } from "./upload.mjs";

import {
  handleAuth,
} from "./routes/auth.mjs";

import {
  handleAI,
} from "./routes/ai.mjs";

import {
  handleProfile,
} from "./routes/profile.mjs";

import {
  handleChangePassword,
} from "./routes/changePassword.mjs";

import {
  handleCollection,
} from "./routes/collections.mjs";

import {
  handleRegistrationRequests,
} from "./routes/registrationRequests.mjs";

/* =========================================
   SERVE STATIC FILES
========================================= */

function serveStaticFile(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return false;
  }

  const requestUrl = new URL(
    req.url || "/",
    `http://${req.headers.host || "localhost"}`
  );

  if (!requestUrl.pathname.startsWith("/uploads/")) {
    return false;
  }

  let requestedName;
  try {
    requestedName = decodeURIComponent(
      requestUrl.pathname.slice("/uploads/".length)
    );
  } catch {
    return false;
  }

  const filePath = path.resolve(uploadDir, requestedName);
  const relativePath = path.relative(uploadDir, filePath);

  if (
    !relativePath ||
    relativePath.startsWith("..") ||
    path.isAbsolute(relativePath)
  ) {
    return false;
  }

  if (!fs.existsSync(filePath)) {
    return false;
  }

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Content-Disposition", "attachment");

  const stream = fs.createReadStream(filePath);
  stream.on("error", () => {
    if (!res.headersSent) {
      sendError(res, 404, "File not found.");
    } else {
      res.destroy();
    }
  });
  stream.pipe(res);

  return true;
}

/* =========================================
   SERVER
========================================= */

const server = createServer(async (req, res) => {
  applyCors(req, res);

  if (req.method === "OPTIONS") {
    return send(res, 204);
  }

  try {
    if (serveStaticFile(req, res)) {
      return;
    }

    const url = new URL(
      req.url || "/",
      `http://${req.headers.host || "localhost"}`
    );

    const pathParts = url.pathname
      .split("/")
      .filter(Boolean);

    /* =========================================
       FILE UPLOAD
    ========================================= */

    if (
      req.method === "POST" &&
      url.pathname === "/api/upload"
    ) {
      return handleUpload(req, res);
    }

    /* =========================================
       HEALTH
    ========================================= */

    if (url.pathname === "/api/health") {
      await pingDb();

      return send(res, 200, {
        ok: true,
        database: "PostgreSQL",
        storage: "campusiq_records (JSONB)",
        aiConfigured: Boolean(GEMINI_API_KEY),
        timestamp: new Date().toISOString(),
      });
    }

    /* =========================================
   ROOT ROUTE
========================================= */

if (url.pathname === "/") {
  return send(res, 200, {
    success: true,
    name: "CampusIQ Backend",
    version: "1.0.0",
    status: "Running",
  });
}

/* =========================================
   ROUTES
========================================= */

if (pathParts[0] !== "api") {
  return sendError(res, 404, "Route not found.");
}

    switch (pathParts[1]) {
      case "auth":
        return handleAuth(req, res, pathParts);

      case "profile":
        return handleProfile(req, res);

      case "change-password":
        return handleChangePassword(
          req,
          res
        );

      case "registration-requests":
        return handleRegistrationRequests(
          req,
          res,
          pathParts
        );

      case "db":
        return handleCollection(
          req,
          res,
          pathParts,
          url
        );

      case "analytics":
        return handleAnalytics(
          req,
          res
        );

      case "ai":
        return handleAI(
          req,
          res
        );

      default:
        return sendError(
          res,
          404,
          "Route not found."
        );
    }

  } catch (error) {
    console.error(error);

    return sendError(
      res,
      500,
      NODE_ENV === "production"
        ? "Internal server error."
        : error.message || "Internal server error."
    );
  }
});

/* =========================================
   START SERVER
========================================= */

server.listen(PORT, "0.0.0.0", () => {
  console.log(
    `PostgreSQL API server listening on port ${PORT}`
  );

  if (!DATABASE_URL) {
    console.warn(
      "DATABASE_URL is not set. Add your Neon PostgreSQL connection string to .env."
    );
  }
});