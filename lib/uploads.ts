import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { db } from "./db";

const MAX_BYTES = 6 * 1024 * 1024;
const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

export function uploadDir() {
  return path.resolve(process.env.UPLOAD_DIR ?? "./storage/uploads");
}

/**
 * Save an uploaded file outside public/. Files are only served through
 * /api/files/[id], which checks who may see them (ID documents: owner and admins).
 */
export async function saveUpload(
  file: File | null,
  ownerId: string,
  kind: "ID_DOC" | "CAC_DOC" | "LISTING_PHOTO",
  opts: { imagesOnly?: boolean } = {},
) {
  if (!file || file.size === 0) return null;
  const ext = TYPES[file.type];
  if (!ext || (opts.imagesOnly && ext === "pdf")) throw new Error("Upload a JPG, PNG, WebP" + (opts.imagesOnly ? "" : " or PDF") + " file.");
  if (file.size > MAX_BYTES) throw new Error("Files must be under 6 MB.");

  const rel = path.join(kind.toLowerCase(), `${Date.now()}-${randomBytes(8).toString("hex")}.${ext}`);
  const abs = path.join(uploadDir(), rel);
  await mkdir(path.dirname(abs), { recursive: true });
  await writeFile(abs, Buffer.from(await file.arrayBuffer()));

  return db.fileUpload.create({
    data: { ownerId, kind, path: rel, mime: file.type, size: file.size },
  });
}
