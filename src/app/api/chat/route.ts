import { createSign } from "node:crypto";
import { isAdmin, limited } from "@/lib/auth";
import { notify } from "@/lib/push";

const b64 = (v: object) => Buffer.from(JSON.stringify(v)).toString("base64url");

/** A Firebase custom token is a JWT signed with the service-account key: no extra library needed. */
function customToken(account: { client_email: string; private_key: string }, uid: string, claims: object) {
  const now = Math.floor(Date.now() / 1000);
  const body = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({
    iss: account.client_email, sub: account.client_email,
    aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit",
    iat: now, exp: now + 3600, uid, claims,
  })}`;
  return `${body}.${createSign("RSA-SHA256").update(body).sign(account.private_key, "base64url")}`;
}

/** Gives the signed-in dashboard a Firebase token with admin rights. */
export async function GET() {
  if (!(await isAdmin())) return Response.json({ error: "Not signed in as admin" }, { status: 401 });
  const json = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!json) return Response.json({ error: "FIREBASE_SERVICE_ACCOUNT is missing on the server" }, { status: 503 });
  let account;
  try { account = JSON.parse(json); } catch { return Response.json({ error: "FIREBASE_SERVICE_ACCOUNT is not valid JSON (paste the whole key file on one line)" }, { status: 500 }); }
  try {
    return Response.json({ token: customToken(account, "admin", { admin: true }) });
  } catch {
    return Response.json({ error: "The private key in FIREBASE_SERVICE_ACCOUNT could not be used. Download a fresh key and paste the whole file." }, { status: 500 });
  }
}

/** Phone alert for a new visitor message. */
export async function POST(req: Request) {
  if (limited(req, "chat", 5)) return new Response(null, { status: 429 });
  const { name } = await req.json().catch(() => ({}));
  await notify({ title: "New chat message", body: String(name ?? "Visitor").slice(0, 40), url: "/admin?tab=Messages" }, true).catch(() => {});
  return new Response(null, { status: 204 });
}
