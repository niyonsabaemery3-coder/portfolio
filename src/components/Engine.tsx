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
        import("@/engine/sections"), import("@/engine/chat"), import("@/engine/progress"),
      ]);
      const [core, hero, extras, sections, chat, progress] = mods.map((m) => m.default as (ctx?: unknown) => unknown);
      const ctx = core();
      [hero, extras, sections, chat].forEach((init) => init(ctx));
      progress();
      window.dispatchEvent(new Event("resize"));
    })();
  }, []);
  return null;
}
