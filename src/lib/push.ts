import { sendNotification, setVapidDetails } from "web-push";
import { load, names, remove } from "@/lib/store";

export async function notify(data: { title: string; body: string; url: string }, admin: boolean) {
  const { NEXT_PUBLIC_VAPID_PUBLIC_KEY: pub, VAPID_PRIVATE_KEY: key, ADMIN_EMAIL } = process.env;
  if (!pub || !key) return;
  setVapidDetails(`mailto:${ADMIN_EMAIL || "niyonsabaemery3@gmail.com"}`, pub, key);
  await Promise.all((await names(admin ? "push-admin" : "push")).map(async (file) => {
    const raw = await load(file);
    if (!raw) return;
    try { await sendNotification(JSON.parse(raw.toString()), JSON.stringify(data), { TTL: 3 * 86400, timeout: 5000 }); }
    catch (e) { const code = (e as { statusCode?: number }).statusCode; if (code === 404 || code === 410) await remove(file); }
  }));
}
