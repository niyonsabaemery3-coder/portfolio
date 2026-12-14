import { NextResponse } from "next/server";
import { checkLogin, COOKIE, limited, newSession } from "@/lib/auth";

export async function POST(req: Request) {
  if (limited(req, "login", 6)) return NextResponse.json({ error: "Too many attempts. Wait 10 minutes." }, { status: 429 });
  const { user, pass } = await req.json().catch(() => ({}));
  if (!checkLogin(String(user), String(pass))) return NextResponse.json({ error: "Wrong username or password." }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, newSession(), { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 8 * 3600 });
  return res;
}
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE);
  return res;
}
