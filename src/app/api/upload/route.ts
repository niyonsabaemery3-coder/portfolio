import { randomUUID } from "node:crypto";
import { isAdmin } from "@/lib/auth";
import { save } from "@/lib/store";

const TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };

export async function POST(req: Request) {
  if (!(await isAdmin())) return new Response(null, { status: 401 });
  const file = (await req.formData()).get("file");
  if (!(file instanceof File) || !TYPES[file.type] || file.size > 4_000_000) return new Response("PNG, JPG or WEBP under 4 MB", { status: 400 });
  const name = `${randomUUID()}.${TYPES[file.type]}`;
  await save(`uploads/${name}`, Buffer.from(await file.arrayBuffer()), file.type);
  return Response.json({ url: `/api/file?n=${name}` });
}
