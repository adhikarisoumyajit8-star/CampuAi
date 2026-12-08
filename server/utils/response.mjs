import { CLIENT_ORIGINS } from "../config/env.mjs";

export function applyCors(req, res) {
  const origin = req.headers.origin;

  if (origin && CLIENT_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }

  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PATCH, PUT, DELETE, OPTIONS"
  );
}

export function send(res, status, body = null) {
  res.writeHead(status, {
    "Content-Type": "application/json",
  });

  res.end(
    body === null
      ? ""
      : JSON.stringify(body)
  );
}

export function sendError(
  res,
  status,
  message
) {
  send(res, status, {
    error: message,
  });
}

export async function parseBody(req) {
  const chunks = [];

  for await (const chunk of req) {
    chunks.push(chunk);
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(
    Buffer.concat(chunks).toString("utf8")
  );
}