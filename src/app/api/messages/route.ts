import { randomUUID } from "node:crypto";
import { notify } from "@/lib/push";
import { isAdmin, limited } from "@/lib/auth";
import { load, names, remove, save } from "@/lib/store";

export const dynamic = "force-dynamic";
const no = (status: number) => new Response(null, { status });
const valid = (id: unknown): id is string => typeof id === "string" && /^messages\/[\w-]+\.json$/.test(id);

export async function POST(req: Request) {
  if (limited(req, "msg", 20)) return no(429);
  const { text, source } = await req.json().catch(() => ({}));
  if (typeof text !== "string" || !text.trim() || text.length > 3000) return no(400);
  await save(`messages/${Date.now()}-${randomUUID()}.json`, JSON.stringify({ text: text.trim(), source: source === "chat" ? "chat" : "form", at: Date.now(), read: false }));
  await notify({ title: "New message · Niyonsaba Emery", body: text.trim().slice(0, 100), url: "/admin?tab=Messages" }, true).catch(() => {});
  return Response.json({ ok: true });
}
export async function GET() {
  if (!(await isAdmin())) return no(401);
  const ids = (await names("messages")).sort().reverse().slice(0, 100);
  const all = await Promise.all(ids.map(async (id) => { const b = await load(id); return b ? { id, ...JSON.parse(b.toString()) } : null; }));
  return Response.json(all.filter(Boolean));
}
export async function PATCH(req: Request) {
  if (!(await isAdmin())) return no(401);
  const { id } = await req.json();
  const b = valid(id) ? await load(id) : null;
  if (!b) return no(404);
  await save(id, JSON.stringify({ ...JSON.parse(b.toString()), read: true }));
  return no(204);
}
export async function DELETE(req: Request) {
  if (!(await isAdmin())) return no(401);
  const { id } = await req.json();
  if (!valid(id)) return no(400);
  await remove(id);
  return no(204);
}
