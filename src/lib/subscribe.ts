/** Asks permission (needs a click) and registers this device for push notifications. */
export async function subscribe(admin = false): Promise<string> {
  const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!key) return "Notifications are not configured yet.";
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return "This browser does not support notifications. On iPhone, add the site to the Home Screen first.";
  if ((await Notification.requestPermission()) !== "granted") return "Notifications are blocked in your browser settings.";
  await navigator.serviceWorker.register("/sw.js");
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }));
  const saved = `push-${admin}`;
  try { if (localStorage.getItem(saved) === sub.endpoint) return "Notifications are on for this device."; } catch {}
  const r = await fetch("/api/push", { method: "POST", body: JSON.stringify({ sub, admin }) });
  if (r.ok) try { localStorage.setItem(saved, sub.endpoint); } catch {}
  return r.ok ? "Notifications are on for this device." : "Could not save this device.";
}
