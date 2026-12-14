import { load } from "@/lib/store";

export async function GET(req: Request) {
  const name = new URL(req.url).searchParams.get("n") ?? "";
  const m = /^[\w-]+\.(png|jpg|webp)$/.exec(name);
  const data = m ? await load(`uploads/${name}`) : null;
  if (!m || !data) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(data), { headers: { "Content-Type": `image/${m[1] === "jpg" ? "jpeg" : m[1]}`, "Cache-Control": "public, max-age=31536000, immutable" } });
}
