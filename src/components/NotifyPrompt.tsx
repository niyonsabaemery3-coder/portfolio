"use client";
import { useEffect, useState } from "react";
import { subscribe } from "@/lib/subscribe";

export default function NotifyPrompt() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || !("PushManager" in window)) return;
    if (Notification.permission === "granted") { void subscribe(); return; } // keeps the device registered after updates
    let dismissed = false;
    try { dismissed = Boolean(localStorage.getItem("notify-later")); } catch {}
    if (Notification.permission === "default" && !dismissed) { const t = setTimeout(() => setShow(true), 12000); return () => clearTimeout(t); }
  }, []);
  if (!show) return null;
  const close = () => { setShow(false); try { localStorage.setItem("notify-later", "1"); } catch {} };
  const btn = "tw:cursor-pointer tw:rounded-full tw:border tw:border-solid tw:px-4 tw:py-2 tw:text-sm tw:font-semibold";
  return (
    <div role="dialog" aria-label="Notifications" className="tw:fixed tw:inset-x-3 tw:bottom-24 tw:z-50 tw:mx-auto tw:flex tw:max-w-md tw:flex-wrap tw:items-center tw:gap-3 tw:rounded-3xl tw:border tw:border-solid tw:border-(--ln) tw:bg-(--bg2) tw:p-4 tw:text-(--tx) tw:shadow-xl">
      <img src="/assets/images/logo.webp" alt="" width={40} height={40} />
      <span className="tw:min-w-40 tw:flex-1 tw:text-sm">Get notified about new projects and certificates.</span>
      <button className={`${btn} tw:border-(--ln) tw:bg-transparent tw:text-(--tx)`} onClick={close}>Not now</button>
      <button className={`${btn} tw:border-(--red) tw:bg-(--red) tw:text-white`} onClick={async () => { await subscribe(); close(); }}>Allow</button>
    </div>
  );
}
