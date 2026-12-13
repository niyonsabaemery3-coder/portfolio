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
      const [core, hero, extras, sections, progress] = mods.map((m) => m.default as (ctx?: unknown) => unknown);
      const ctx = core();
      [hero, extras, sections].forEach((init) => init(ctx));
      progress();
      window.dispatchEvent(new Event("resize"));

      const io = new IntersectionObserver((list) =>
        list.forEach((e) => e.target.toggleAttribute("data-offscreen", !e.isIntersecting)), { rootMargin: "100px" });
      document.querySelectorAll("main > section").forEach((s) => io.observe(s));

      // Chat is not needed for the first view, so it loads when the browser is free.
      const loadChat = async () => ((await import("@/engine/chat")).default as (c: unknown) => void)(ctx);
      if ("requestIdleCallback" in window) requestIdleCallback(() => void loadChat(), { timeout: 3000 });
      else setTimeout(loadChat, 1500);
    })();
  }, []);
  return null;
}
