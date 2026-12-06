import { requireViewer } from "@/server/dal";
import { fileResponse, handle } from "@/server/http";
import { readAttachment } from "@/server/services/files";

/** GET lampiran (pratinjau inline untuk gambar/PDF). */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const v = await requireViewer();
    const { id } = await ctx.params;
    const f = await readAttachment(v, Number(id));
    return fileResponse(f.body, f.fileName, f.mime, /^(image\/|application\/pdf)/.test(f.mime));
  });
}
