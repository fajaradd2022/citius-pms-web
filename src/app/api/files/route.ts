import { NextResponse } from "next/server";
import { requireViewer } from "@/server/dal";
import { handle } from "@/server/http";
import { saveUpload } from "@/server/services/files";
import { AppError } from "@/server/errors";

/** POST multipart `file` (+ `owner`: ticket|message|card) → lampiran pending untuk ditautkan saat kirim. */
export async function POST(req: Request) {
  return handle(async () => {
    const v = await requireViewer();
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new AppError("Pilih file untuk diunggah.");
    const owner = String(form.get("owner") ?? "ticket");
    const a = await saveUpload(v, file, owner === "card" ? "card" : owner === "message" ? "message" : "ticket");
    return NextResponse.json(a, { status: 201 });
  });
}
