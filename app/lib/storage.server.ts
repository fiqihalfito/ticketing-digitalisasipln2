import path from "node:path";
import { S3Client } from "bun";
import {
  normalizeMimeType,
  validateAttachmentFile,
  validateAttachmentList,
} from "./attachment-rules";

export { normalizeMimeType, validateAttachmentFile, validateAttachmentList };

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
    virtualHostedStyle: false,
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

export async function uploadAttachmentFile(
  ticketId: string,
  file: File
): Promise<StoredAttachment> {
  const err = validateAttachmentFile(file);
  if (err) {
    throw new Error(err);
  }

  const cleanName = sanitizeFilename(file.name);
  const key = `tickets/${ticketId}/${crypto.randomUUID()}-${cleanName}`;
  const mimeType = normalizeMimeType(file.type, file.name);
  const bytes = new Uint8Array(await file.arrayBuffer());

  const s3 = getS3Client();
  if (s3) {
    await s3.write(key, bytes, { type: mimeType });
  } else {
    const targetPath = path.resolve(LOCAL_STORAGE_ROOT, key);
    if (!targetPath.startsWith(LOCAL_STORAGE_ROOT + path.sep)) {
      throw new Error("Invalid storage path");
    }
    await Bun.write(targetPath, bytes);
  }

  return {
    key,
    title: file.name,
    mimeType,
    fileSize: bytes.byteLength,
  };
}

export async function readAttachmentFile(
  key: string
): Promise<{ bytes: Uint8Array; contentType?: string } | null> {
  const s3 = getS3Client();
  if (s3) {
    try {
      const fileRef = s3.file(key);
      const exists = await fileRef.exists();
      if (exists) {
        const bytes = new Uint8Array(await fileRef.arrayBuffer());
        return { bytes };
      }
    } catch {
      // Fall through to local storage fallback
    }
  }

  const normalizedKey = key.replace(/^\/+/, "");
  const targetPath = path.resolve(LOCAL_STORAGE_ROOT, normalizedKey);
  if (!targetPath.startsWith(LOCAL_STORAGE_ROOT + path.sep)) {
    return null;
  }
  try {
    const file = Bun.file(targetPath);
    if (!(await file.exists())) {
      return null;
    }
    return { bytes: await file.bytes() };
  } catch {
    return null;
  }
}
