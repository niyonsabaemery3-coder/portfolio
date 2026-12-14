import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { isAdmin, limited } from "@/lib/auth";
import { notify } from "@/lib/push";

/** Gives the signed-in dashboard a Firebase token with admin rights. */
export async function GET() {
  if (!(await isAdmin())) return new Response(null, { status: 401 });
  const json = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!json) return new Response(null, { status: 503 });
  const app = getApps()[0] ?? initializeApp({ credential: cert(JSON.parse(json)) });
  return Response.json({ token: await getAuth(app).createCustomToken("admin", { admin: true }) });
}
/** Phone alert for a new visitor message. */
export async function POST(req: Request) {
  if (limited(req, "chat", 5)) return new Response(null, { status: 429 });
  const { name } = await req.json().catch(() => ({}));
  await notify({ title: "New chat message", body: String(name ?? "Visitor").slice(0, 40), url: "/admin?tab=Messages" }, true).catch(() => {});
  return new Response(null, { status: 204 });
}
