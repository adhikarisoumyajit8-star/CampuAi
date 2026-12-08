import upload, {
  InvalidUploadError,
  storeUploadedFile,
} from "../upload.mjs";

import {
  send,
  sendError,
} from "../utils/response.mjs";

import { getAuthUser } from "../middleware/authMiddleware.mjs";

function getApiOrigin(req) {
  if (process.env.PUBLIC_API_URL) {
    return new URL(process.env.PUBLIC_API_URL).origin;
  }

  const host = String(
    req.headers["x-forwarded-host"] || req.headers.host || "localhost"
  )
    .split(",")[0]
    .trim();
  const protocol = String(
    req.headers["x-forwarded-proto"] || "http"
  )
    .split(",")[0]
    .trim();

  return `${protocol}://${host}`;
}

export async function handleUpload(req, res) {
  const user = await getAuthUser(req);

  if (!user) {
    return sendError(res, 401, "Authentication required.");
  }

  let uploadError;

  await new Promise((resolve) => {
    upload.single("file")(req, res, (error) => {
      uploadError = error;
      resolve();
    });
  });

  if (uploadError) {
    return sendError(res, 400, uploadError.message);
  }

  if (!req.file) {
    return sendError(res, 400, "No file uploaded.");
  }

  try {
    const storedFile = await storeUploadedFile(req.file);
    const fileUrl =
      storedFile.signedUrl ||
      new URL(
        `/uploads/${encodeURIComponent(storedFile.key)}`,
        getApiOrigin(req)
      ).toString();

    return send(res, 200, { fileUrl });
  } catch (error) {
    if (error instanceof InvalidUploadError) {
      return sendError(res, 400, error.message);
    }

    console.error("File upload failed:", error);
    return sendError(
      res,
      500,
      "File upload could not be completed."
    );
  }
}
