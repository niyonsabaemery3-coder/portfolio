import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE = "admin";
const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
function sign(exp: string) {
  const { SESSION_SECRET, ADMIN_PASSWORD } = process.env;
  if (!SESSION_SECRET || SESSION_SECRET.length < 32 || !ADMIN_PASSWORD) throw new Error("Admin is not configured");
  return createHmac("sha256", SESSION_SECRET + ADMIN_PASSWORD).update(exp).digest("hex");
}
export function checkLogin(user: string, pass: string) {
  const { ADMIN_USER, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_USER || !ADMIN_PASSWORD) return false;
  const u = same(user, ADMIN_USER), p = same(pass, ADMIN_PASSWORD);
  return u && p;
}
export function newSession() {
  const exp = String(Date.now() + 8 * 3600_000);
  return `${exp}.${sign(exp)}`;
}
export async function isAdmin() {
  const [exp, mac] = (await cookies()).get(COOKIE)?.value.split(".") ?? [];
  try { return Boolean(exp && mac && Number(exp) > Date.now() && same(mac, sign(exp))); } catch { return false; }
}

const hits = new Map<string, number[]>();
/** Best-effort limit per server instance. */
export function limited(req: Request, key: string, max: number) {
  const id = key + (req.headers.get("x-forwarded-for") ?? "").split(",")[0];
  const recent = (hits.get(id) ?? []).filter((t) => Date.now() - t < 600_000);
  hits.set(id, [...recent, Date.now()]);
  return recent.length >= max;
}
