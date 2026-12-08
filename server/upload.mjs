import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import multer from "multer";
import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import {
  R2_ACCOUNT_ID,
  R2_ACCESS_KEY_ID,
  R2_SECRET_ACCESS_KEY,
  R2_BUCKET_NAME,
  R2_CONFIGURED,
  UPLOAD_DIR,
} from "./config/env.mjs";

export const uploadDir = UPLOAD_DIR;

export class InvalidUploadError extends Error {}

const r2Client = R2_CONFIGURED
  ? new S3Client({
      region: "auto",
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_ACCESS_KEY,
      },
    })
  : null;

if (!r2Client) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const extensionsByMimeType = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "application/pdf": ".pdf",
};

function hasExpectedSignature(file) {
  if (file.mimetype === "image/png") {
    return file.buffer
      .subarray(0, 8)
      .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }

  if (
    file.mimetype === "image/jpeg" ||
    file.mimetype === "image/jpg"
  ) {
    return (
      file.buffer[0] === 0xff &&
      file.buffer[1] === 0xd8 &&
      file.buffer[2] === 0xff
    );
  }

  return (
    file.mimetype === "application/pdf" &&
    file.buffer.subarray(0, 5).toString("ascii") === "%PDF-"
  );
}

export async function storeUploadedFile(file) {
  if (!hasExpectedSignature(file)) {
    throw new InvalidUploadError(
      "File contents do not match the allowed file type."
    );
  }

  const key = `${randomUUID()}${extensionsByMimeType[file.mimetype]}`;

  if (r2Client) {
    await r2Client.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ContentDisposition: "attachment",
      })
    );

    const signedUrl = await getSignedUrl(
      r2Client,
      new GetObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
        ResponseContentDisposition: "attachment",
      }),
      { expiresIn: 3600 }
    );

    return { key, signedUrl };
  }

  await writeFile(path.join(uploadDir, key), file.buffer, {
    flag: "wx",
  });

  return { key, signedUrl: null };
}

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, callback) => {
    if (!Object.hasOwn(extensionsByMimeType, file.mimetype)) {
      callback(new Error("Only PNG, JPEG, and PDF files are allowed."));
      return;
    }

    callback(null, true);
  },
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

export default upload;
