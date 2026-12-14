"use client";
import { useEffect, useRef } from "react";

/** Starts the prototype's animations once, after React has put the page in the DOM. */
export default function Engine() {
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      const mods = await Promise.all([
        import("@/engine/core"), import("@/engine/hero"), import("@/engine/extras"),
        import("@/engine/sections"), import("@/engine/progress"),
      ]);
      // Content edited in the dashboard replaces the defaults from config.ts.
      const { CONFIG } = await import("@/data/config");
      const saved = await fetch("/api/content", { signal: AbortSignal.timeout(4000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (saved) Object.assign(CONFIG, saved);
      CONFIG.projects.forEach((p: { img?: string; live?: string; gh?: string }) => {
        if (!p.img && !p.live && p.gh) p.img = p.gh.replace("https://github.com/", "https://opengraph.githubassets.com/1/");
      });
      const [core, hero, extras, sections, progress] = mods.map((m) => m.default as (ctx?: unknown) => unknown);
      const ctx = core();
      [hero, extras, sections].forEach((init) => init(ctx));
      progress();
      window.dispatchEvent(new Event("resize"));

      const io = new IntersectionObserver((list) =>
        list.forEach((e) => e.target.toggleAttribute("data-offscreen", !e.isIntersecting)), { rootMargin: "100px" });
      document.querySelectorAll("main > section").forEach((s) => io.observe(s));

      // Chat is not needed for the first view, so it loads when the browser is free.
      const loadChat = async () => !process.env.NEXT_PUBLIC_FIREBASE_API_KEY && ((await import("@/engine/chat")).default as (c: unknown) => void)(ctx);
      if ("requestIdleCallback" in window) requestIdleCallback(() => void loadChat(), { timeout: 3000 });
      else setTimeout(loadChat, 1500);
    })();
  }, []);
  return null;
}
