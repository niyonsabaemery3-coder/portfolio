import { CONFIG } from "@/data/config";
import { notify } from "@/lib/push";
import { isAdmin } from "@/lib/auth";
import { load, save } from "@/lib/store";

export const dynamic = "force-dynamic";
const KEYS = ["aboutMe", "contact", "socials", "journey", "projects", "certificates"] as const;
const pick = (o: Record<string, unknown>) => Object.fromEntries(KEYS.filter((k) => k in o).map((k) => [k, o[k]]));

export async function GET() {
  const saved = await load("content.json").catch(() => null);
  return Response.json({ ...pick(CONFIG), ...(saved ? JSON.parse(saved.toString()) : {}) });
}
export async function PUT(req: Request) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const body = await req.text();
  if (body.length > 200_000) return new Response("Too large", { status: 413 });
  const before = await (await GET()).json();
  const next = pick(JSON.parse(body));
  await save("content.json", JSON.stringify(next));
  type Item = { n?: string; desc?: string };
  const added = (key: "projects" | "certificates") => {
    const old = new Set((before[key] as Item[]).map((i) => i.n ?? i.desc));
    return ((next[key] ?? []) as Item[]).map((i) => i.n ?? i.desc).filter((name) => name && !old.has(name));
  };
  for (const [key, label, hash] of [["projects", "New project", "projects"], ["certificates", "New certificate", "certs"]] as const) {
    const fresh = added(key);
    if (fresh.length) await notify({ title: `${label} · Niyonsaba Emery`, body: fresh.join(", ").slice(0, 100), url: `/#${hash}` }, false).catch(() => {});
  }
  return Response.json({ ok: true });
}
