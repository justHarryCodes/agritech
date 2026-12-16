import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { uploadDir } from "@/lib/uploads";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const file = await db.fileUpload.findUnique({ where: { id } });
  if (!file) return new NextResponse("Not found", { status: 404 });

  // Listing photos are visible to anyone with market access; ID and CAC
  // documents only to their owner and admins.
  if (file.kind !== "LISTING_PHOTO") {
    const user = await getUser();
    if (!user || (user.id !== file.ownerId && !user.isAdmin)) {
      return new NextResponse("Not found", { status: 404 });
    }
  }

  const abs = path.join(uploadDir(), file.path);
  if (!abs.startsWith(uploadDir() + path.sep)) return new NextResponse("Not found", { status: 404 });
  const body = await readFile(abs).catch(() => null);
  if (!body) return new NextResponse("Not found", { status: 404 });

  return new NextResponse(body, {
    headers: {
      "Content-Type": file.mime,
      "Cache-Control": file.kind === "LISTING_PHOTO" ? "public, max-age=86400" : "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
