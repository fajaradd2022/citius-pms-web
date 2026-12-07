import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { isCustomer, type Viewer } from "@/server/access";
import { AppError, NotFoundError, assert } from "@/server/errors";
import { canSeeTicket } from "@/server/services/tickets";

/**
 * Lampiran disimpan di disk server (PRD §13.1: S3/MinIO atau disk). Unggahan baru berstatus "pending"
 * (ownerId 0) sampai ditautkan ke tiket / pesan / kartu oleh service terkait.
 */
const MAX = 10 * 1024 * 1024;
const ALLOWED = /^(image\/(png|jpe?g|gif|webp|heic)|application\/pdf|text\/plain|application\/(vnd\.openxmlformats-officedocument\.[a-z.]+|msword|vnd\.ms-excel|zip))$/;

// Direktori runtime (bukan aset build) - turbopackIgnore mencegah tracing seluruh proyek.
const root = () => path.resolve(/*turbopackIgnore: true*/ process.env.STORAGE_DIR ?? "./storage");

export async function saveUpload(v: Viewer, file: File, ownerType: "ticket" | "message" | "card" = "ticket") {
  assert(file.size > 0, "File kosong.");
  assert(file.size <= MAX, "Ukuran lampiran maksimal 10 MB.");
  assert(ALLOWED.test(file.type), "Jenis file tidak didukung (gambar, PDF, dokumen Office, teks).");
  if (ownerType === "card" && isCustomer(v)) throw new AppError("Tidak diizinkan.", 403);
  const now = new Date();
  const rel = path.join(String(now.getFullYear()), String(now.getMonth() + 1).padStart(2, "0"), `${randomUUID()}${path.extname(file.name).toLowerCase().slice(0, 10)}`);
  const abs = path.join(/*turbopackIgnore: true*/ root(), rel);
  await mkdir(path.dirname(abs), { recursive: true });
  await writeFile(abs, Buffer.from(await file.arrayBuffer()));
  const [a] = await db
    .insert(schema.attachments)
    .values({ ownerType, ownerId: 0, fileName: file.name.slice(0, 200), fileUrl: rel.replaceAll("\\", "/"), mime: file.type, size: file.size, uploadedBy: v.id })
    .returning();
  return { id: a.id, fileName: a.fileName, size: a.size, mime: a.mime };
}

/** Unduh lampiran - hak akses mengikuti pemiliknya (tiket / pesan internal / kartu). */
export async function readAttachment(v: Viewer, id: number) {
  const [a] = await db.select().from(schema.attachments).where(eq(schema.attachments.id, id));
  if (!a) throw new NotFoundError("Lampiran tidak ditemukan.");
  let ok = a.uploadedBy === v.id;
  if (!ok && a.ownerType === "ticket") {
    const [t] = await db.select().from(schema.tickets).where(eq(schema.tickets.id, a.ownerId));
    ok = !!t && canSeeTicket(v, t);
  } else if (!ok && a.ownerType === "message") {
    const [m] = await db.select({ ticketId: schema.ticketMessages.ticketId, internal: schema.ticketMessages.isInternal }).from(schema.ticketMessages).where(eq(schema.ticketMessages.id, a.ownerId));
    const [t] = m ? await db.select().from(schema.tickets).where(eq(schema.tickets.id, m.ticketId)) : [];
    ok = !!t && canSeeTicket(v, t) && (!m.internal || !isCustomer(v));
  } else if (!ok && (a.ownerType === "card" || a.ownerType === "import")) {
    ok = !isCustomer(v);
  } else if (!ok && a.ownerType === "scope") {
    const [s] = await db.select({ ticketId: schema.ticketScopes.ticketId }).from(schema.ticketScopes).where(eq(schema.ticketScopes.id, a.ownerId));
    const [t] = s ? await db.select().from(schema.tickets).where(eq(schema.tickets.id, s.ticketId)) : [];
    ok = !!t && canSeeTicket(v, t);
  }
  if (!ok) throw new NotFoundError("Lampiran tidak ditemukan.");
  const abs = path.join(/*turbopackIgnore: true*/ root(), a.fileUrl);
  if (!abs.startsWith(root())) throw new NotFoundError();
  return { body: await readFile(/*turbopackIgnore: true*/ abs), fileName: a.fileName, mime: a.mime };
}
