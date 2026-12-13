// Cloudflare Worker + Resend. Set RESEND_API_KEY (secret), TO_EMAIL, FROM_EMAIL, SITE_ORIGIN.
export default {
  async fetch(req, env) {
    const cors = { "Access-Control-Allow-Origin": env.SITE_ORIGIN, "Access-Control-Allow-Headers": "Content-Type" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST" || req.headers.get("Origin") !== env.SITE_ORIGIN) return new Response("Not allowed", { status: 403, headers: cors });
    const { text } = await req.json().catch(() => ({}));
    if (typeof text !== "string" || !text.trim() || text.length > 3000) return new Response("Bad request", { status: 400, headers: cors });
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: env.FROM_EMAIL, to: env.TO_EMAIL, subject: "Portfolio message", text }),
    });
    return new Response(r.ok ? "ok" : "failed", { status: r.ok ? 200 : 502, headers: cors });
  },
};
