import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { isAdmin, limited } from "@/lib/auth";
import { notify } from "@/lib/push";

/** Gives the signed-in dashboard a Firebase token with admin rights. */
export async function GET() {
  if (!(await isAdmin())) return Response.json({ error: "Not signed in as admin" }, { status: 401 });
  const json = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!json) return Response.json({ error: "FIREBASE_SERVICE_ACCOUNT is missing on the server" }, { status: 503 });
  let account;
  try { account = JSON.parse(json); } catch { return Response.json({ error: "FIREBASE_SERVICE_ACCOUNT is not valid JSON (paste the whole key file on one line)" }, { status: 500 }); }
  try {
    const app = getApps()[0] ?? initializeApp({ credential: cert(account) });
    return Response.json({ token: await getAuth(app).createCustomToken("admin", { admin: true }) });
  } catch (e) {
    // Only the error code, never the key itself.
    const code = (e as { code?: string }).code;
    return Response.json({ error: `Could not create the token${code ? ` (${code})` : ""}. Check that the key belongs to this Firebase project.` }, { status: 500 });
  }
}
/** Phone alert for a new visitor message. */
export async function POST(req: Request) {
  if (limited(req, "chat", 5)) return new Response(null, { status: 429 });
  const { name } = await req.json().catch(() => ({}));
  await notify({ title: "New chat message", body: String(name ?? "Visitor").slice(0, 40), url: "/admin?tab=Messages" }, true).catch(() => {});
  return new Response(null, { status: 204 });
}
