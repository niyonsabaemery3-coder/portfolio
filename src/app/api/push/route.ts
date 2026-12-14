import { createHash } from "node:crypto";
import { isAdmin, limited } from "@/lib/auth";
import { save } from "@/lib/store";

// Only real browser push services, so the server never calls arbitrary addresses.
const HOSTS = /(^|\.)(googleapis\.com|mozilla\.com|windows\.com|push\.apple\.com)$/;

export async function POST(req: Request) {
  if (limited(req, "push", 10)) return new Response(null, { status: 429 });
  const { sub, admin } = await req.json().catch(() => ({}));
  let url: URL;
  try { url = new URL(sub.endpoint); } catch { return new Response(null, { status: 400 }); }
  if (url.protocol !== "https:" || !HOSTS.test(url.hostname) || !sub.keys?.auth || !sub.keys?.p256dh) return new Response(null, { status: 400 });
  if (admin && !(await isAdmin())) return new Response(null, { status: 401 });
  const id = createHash("sha256").update(sub.endpoint).digest("hex");
  await save(`${admin ? "push-admin" : "push"}/${id}.json`, JSON.stringify({ endpoint: sub.endpoint, keys: sub.keys }));
  return Response.json({ ok: true });
}
