export const MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024; // 10 MB
export const MAX_ATTACHMENTS_PER_UPLOAD = 10;

export const EXTENSION_TO_MIME: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx":
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".txt": "text/plain",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".bmp": "image/bmp",
  ".avif": "image/avif",
};

export const ALLOWED_ATTACHMENT_EXTENSIONS = new Set(
  Object.keys(EXTENSION_TO_MIME)
);

export const ALLOWED_ATTACHMENT_MIME_TYPES = new Set(
  Object.values(EXTENSION_TO_MIME)
);

export const ATTACHMENT_ACCEPT_ATTR =
  ".pdf,.doc,.docx,.xls,.xlsx,.txt,image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif";

export function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf(".");
  if (lastDot <= 0 || lastDot === filename.length - 1) {
    return "";
  }
  return filename.slice(lastDot).toLowerCase();
}

export function normalizeMimeType(
  rawType: string | undefined | null,
  filename?: string
): string {
  const base = (rawType || "").split(";")[0].trim().toLowerCase();
  if (!base || base === "application/octet-stream") {
    const ext = filename ? getFileExtension(filename) : "";
    if (ext && EXTENSION_TO_MIME[ext]) {
      return EXTENSION_TO_MIME[ext];
    }
    return "application/octet-stream";
  }
  return base;
}

export function validateAttachmentFile(file: File): string | null {
  if (file.size <= 0) {
    return `File "${file.name}" kosong.`;
  }
  if (file.size > MAX_ATTACHMENT_SIZE) {
    return `File "${file.name}" melebihi batas maksimal 10MB.`;
  }

  const ext = getFileExtension(file.name);
  if (ext && !ALLOWED_ATTACHMENT_EXTENSIONS.has(ext)) {
    return `Tipe file "${file.name}" tidak didukung. Hanya PDF, Word, Excel, TXT, dan gambar yang diperbolehkan.`;
  }

  const mime = normalizeMimeType(file.type, file.name);
  if (!ALLOWED_ATTACHMENT_MIME_TYPES.has(mime)) {
    return `Tipe file "${file.name}" tidak didukung. Hanya PDF, Word, Excel, TXT, dan gambar yang diperbolehkan.`;
  }

  return null;
}

export function validateAttachmentList(files: File[]): string | null {
  if (files.length > MAX_ATTACHMENTS_PER_UPLOAD) {
    return `Maksimal ${MAX_ATTACHMENTS_PER_UPLOAD} lampiran per pengiriman.`;
  }
  for (const file of files) {
    const err = validateAttachmentFile(file);
    if (err) {
      return err;
    }
  }
  return null;
}
