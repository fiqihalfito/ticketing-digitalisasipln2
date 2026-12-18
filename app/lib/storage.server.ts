import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { S3Client } from "bun";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
  "text/plain",
  "text/csv",
  "application/json",
  "application/zip",
  "application/x-zip-compressed",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "application/vnd.ms-excel",
]);

const LOCAL_STORAGE_ROOT = path.resolve(process.cwd(), "storage/uploads");

function getS3Client(): S3Client | null {
  const bucket = process.env.S3_BUCKET;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  if (!bucket || !accessKeyId || !secretAccessKey) {
    return null;
  }
  return new S3Client({
    bucket,
    accessKeyId,
    secretAccessKey,
    endpoint: process.env.S3_ENDPOINT || undefined,
    region: process.env.S3_REGION || "us-east-1",
  });
}

function sanitizeFilename(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, "_");
  return base.slice(0, 120) || "attachment";
}

export interface StoredAttachment {
  key: string;
  title: string;
  mimeType: string;
  fileSize: number;
}

export function normalizeMimeType(rawType: string | undefined | null): string {
  const base = (rawType || "application/octet-stream")
    .split(";")[0]
    .trim()
    .toLowerCase();
  return base || "application/octet-stream";
}

export function validateAttachmentFile(file: File): string | null {
  if (file.size <= 0) {
    return `File "${file.name}" kosong.`;
  }
  if (file.size > MAX_FILE_SIZE) {
    return `File "${file.name}" melebihi batas maksimal 10MB.`;
  }
  const mime = normalizeMimeType(file.type);
  if (!ALLOWED_MIME_TYPES.has(mime)) {
    return `Tipe file "${file.name}" (${mime}) tidak didukung.`;
  }
  return null;
}

export async function uploadAttachmentFile(
  ticketId: string,
  file: File
): Promise<StoredAttachment> {
  const err = validateAttachmentFile(file);
  if (err) {
    throw new Error(err);
  }

  const cleanName = sanitizeFilename(file.name);
  const key = `tickets/${ticketId}/${randomUUID()}-${cleanName}`;
  const mimeType = normalizeMimeType(file.type);
  const buffer = Buffer.from(await file.arrayBuffer());

  const s3 = getS3Client();
  if (s3) {
    await s3.write(key, buffer, { type: mimeType });
  } else {
    const targetPath = path.resolve(LOCAL_STORAGE_ROOT, key);
    if (!targetPath.startsWith(LOCAL_STORAGE_ROOT + path.sep)) {
      throw new Error("Invalid storage path");
    }
    await mkdir(path.dirname(targetPath), { recursive: true });
    await writeFile(targetPath, buffer);
  }

  return {
    key,
    title: file.name,
    mimeType,
    fileSize: buffer.byteLength,
  };
}

export async function readAttachmentFile(
  key: string
): Promise<{ bytes: Uint8Array; contentType?: string } | null> {
  const s3 = getS3Client();
  if (s3) {
    const fileRef = s3.file(key);
    const exists = await fileRef.exists();
    if (!exists) {
      return null;
    }
    const bytes = new Uint8Array(await fileRef.arrayBuffer());
    return { bytes };
  }

  const normalizedKey = key.replace(/^\/+/, "");
  const targetPath = path.resolve(LOCAL_STORAGE_ROOT, normalizedKey);
  if (!targetPath.startsWith(LOCAL_STORAGE_ROOT + path.sep)) {
    return null;
  }
  try {
    const buf = await readFile(targetPath);
    return { bytes: new Uint8Array(buf) };
  } catch {
    return null;
  }
}
