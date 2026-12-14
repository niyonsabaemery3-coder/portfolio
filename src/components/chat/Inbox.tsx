"use client";
import { useEffect, useState } from "react";
import { signInWithCustomToken } from "firebase/auth";
import { onDisconnect, onValue, ref, set } from "firebase/database";
import { firebase } from "@/lib/firebase";
import Thread from "./Thread";

type Chat = { uid: string; name: string; last: string; at: number; readA?: number };

export default function Inbox() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [open, setOpen] = useState<Chat | null>(null);
  const [search, setSearch] = useState("");
  const [state, setState] = useState("Connecting…");

  useEffect(() => {
    let off: (() => void)[] = [], stopped = false;
    (async () => {
      const r = await fetch("/api/chat");
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error || `Server answered ${r.status}`);
      const { auth, db } = firebase();
      await signInWithCustomToken(auth, body.token);
      if (stopped) return;
      const me = ref(db, "status/admin");
      off = [
        onValue(ref(db, ".info/connected"), async (s) => { if (s.val()) { await onDisconnect(me).set(false); await set(me, true); } }),
        onValue(ref(db, "meta"), (s) => {
          const list: Chat[] = [];
          s.forEach((c) => { const m = c.val(); if (m?.name) list.push({ uid: c.key!, ...m }); });
          setChats(list.sort((a, b) => b.at - a.at));
          setState("");
        }),
      ];
    })().catch((e: { code?: string; message?: string }) => setState(`Chat could not connect: ${e.code || e.message || "unknown error"}`));
    return () => { stopped = true; off.forEach((f) => f()); if (firebase().auth.currentUser) void set(ref(firebase().db, "status/admin"), false); };
  }, []);

  const box = "tw:h-[70vh] tw:overflow-hidden tw:rounded-3xl tw:border tw:border-solid tw:border-(--ln) tw:bg-(--bg2)";
  return (
    <div className="tw:grid tw:gap-4 tw:lg:grid-cols-[320px_1fr]">
      <div className={`${box} tw:flex tw:flex-col tw:gap-2 tw:p-3 ${open ? "tw:max-lg:hidden" : ""}`}>
        <input aria-label="Search" placeholder="Search people" value={search} onChange={(e) => setSearch(e.target.value)} className="tw:rounded-2xl tw:border tw:border-solid tw:border-(--ln) tw:bg-(--bg) tw:p-3 tw:text-(--tx)" />
        <div className="tw:grid tw:content-start tw:gap-1 tw:overflow-y-auto">
          {(state || !chats.length) && <small className="tw:p-3 tw:text-(--mu)">{state || "No conversations yet."}</small>}
          {chats.filter((c) => c.name.toLowerCase().includes(search.toLowerCase())).map((c) => (
            <button key={c.uid} onClick={() => setOpen(c)} className={`tw:flex tw:cursor-pointer tw:items-center tw:gap-3 tw:rounded-2xl tw:border-0 tw:p-3 tw:text-left tw:text-(--tx) ${open?.uid === c.uid ? "tw:bg-(--red)/15" : "tw:bg-transparent"}`}>
              <b className="tw:grid tw:size-11 tw:shrink-0 tw:place-items-center tw:rounded-full tw:bg-(--red)/15 tw:text-(--red)">{c.name.slice(0, 2).toUpperCase()}</b>
              <span className="tw:min-w-0 tw:flex-1"><b className="tw:block tw:truncate">{c.name}</b><small className="tw:block tw:truncate tw:text-(--mu)">{c.last}</small></span>
              {c.at > (c.readA ?? 0) && <i className="tw:size-2.5 tw:rounded-full tw:bg-(--red)" />}
            </button>
          ))}
        </div>
      </div>
      <div className={`${box} ${open ? "" : "tw:max-lg:hidden"} tw:flex tw:flex-col`}>
        {open ? (<>
          <button onClick={() => setOpen(null)} className="tw:cursor-pointer tw:border-0 tw:bg-transparent tw:p-2 tw:text-left tw:text-(--mu) tw:lg:hidden">← All conversations</button>
          <Thread key={open.uid} uid={open.uid} me="admin" name={open.name} />
        </>) : <p className="tw:m-auto tw:text-(--mu)">Select a conversation</p>}
      </div>
    </div>
  );
}
