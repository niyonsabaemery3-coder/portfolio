"use client";
import { useEffect, useRef, useState } from "react";
import { onDisconnect, onValue, push, ref, serverTimestamp, set, update } from "firebase/database";
import { firebase } from "@/lib/firebase";

type Msg = { id: string; from: "visitor" | "admin" | "bot"; text: string; at: number; reply?: string };
type Meta = { readV?: number; readA?: number; typingV?: boolean; typingA?: boolean };

/** One conversation, used by both the visitor and the dashboard. */
export default function Thread({ uid, me, name }: { uid: string; me: "visitor" | "admin"; name: string }) {
  const cache = `chat:${uid}`;
  const [msgs, setMsgs] = useState<Msg[]>(() => { try { return JSON.parse(localStorage.getItem(cache) || "[]"); } catch { return []; } });
  const [meta, setMeta] = useState<Meta>({});
  const [online, setOnline] = useState(false);
  const [text, setText] = useState("");
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mine = me === "admin" ? "A" : "V", theirs = me === "admin" ? "V" : "A";

  useEffect(() => {
    const { db } = firebase();
    const stop = [
      onValue(ref(db, `chats/${uid}/messages`), (s) => {
        const list: Msg[] = [];
        s.forEach((c) => { list.push({ id: c.key!, ...c.val() }); });
        setMsgs(list);
        try { localStorage.setItem(cache, JSON.stringify(list.slice(-200))); } catch {}
      }),
      onValue(ref(db, `meta/${uid}`), (s) => setMeta(s.val() ?? {})),
      onValue(ref(db, "status/admin"), (s) => setOnline(s.val() === true)),
    ];
    return () => stop.forEach((off) => off());
  }, [uid, cache]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
    if (msgs.length && !document.hidden) void set(ref(firebase().db, `meta/${uid}/read${mine}`), serverTimestamp());
  }, [msgs, meta[`typing${theirs}`], uid, mine, theirs]);

  // Written only when the state changes (not on every key), and cleared automatically if the tab closes.
  const isTyping = useRef(false);
  const typing = (on: boolean) => {
    if (isTyping.current === on) return;
    isTyping.current = on;
    const r = ref(firebase().db, `meta/${uid}/typing${mine}`);
    if (on) void onDisconnect(r).set(false);
    void set(r, on);
  };

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    const { db } = firebase();
    const add = (from: Msg["from"], value: string) =>
      set(push(ref(db, `chats/${uid}/messages`)), { from, text: value, at: serverTimestamp(), ...(reply && from === me ? { reply } : {}) });
    setText(""); setReply(""); typing(false);
    try {
      const first = me === "visitor" && !msgs.some((m) => m.from === "visitor" && Date.now() - m.at < 600_000);
      await add(me, body);
      await update(ref(db, `meta/${uid}`), { last: body.slice(0, 80), at: serverTimestamp(), ...(me === "visitor" ? { name } : {}) });
      if (first) {
        void fetch("/api/chat", { method: "POST", body: JSON.stringify({ name }) });
        if (!online) await add("bot", `Thanks ${name}! Emery is offline right now. Your message is saved and he will reply here.`);
      }
      setError("");
    } catch { setText(body); setError("Not sent. Check your connection."); }
  }

  const day = (t: number) => new Date(t).toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });
  return (
    <div className="tw:flex tw:h-full tw:min-h-0 tw:flex-col">
      <div className="tw:border-0 tw:border-b tw:border-solid tw:border-(--ln) tw:px-4 tw:py-2">
        <b>{me === "admin" ? name : "Emery"}</b>
        <small className="tw:block tw:text-(--mu)">{meta[`typing${theirs}`] ? "typing…" : me === "admin" ? "Visitor" : online ? "● Online" : "Offline"}</small>
      </div>
      <div className="tw:flex tw:min-h-0 tw:flex-1 tw:flex-col tw:gap-1 tw:overflow-y-auto tw:bg-(--bg) tw:p-3" data-lenis-prevent>
        {msgs.map((m, i) => (
          <div key={m.id} className="tw:flex tw:flex-col">
            {(i === 0 || day(m.at) !== day(msgs[i - 1].at)) && <small className="tw:my-2 tw:self-center tw:text-(--mu)">{day(m.at)}</small>}
            <div className={`tw:max-w-[80%] tw:whitespace-pre-wrap tw:break-words tw:rounded-3xl tw:px-4 tw:py-2 ${m.from === me ? "tw:self-end tw:bg-(--red) tw:text-white" : "tw:self-start tw:border tw:border-solid tw:border-(--ln) tw:bg-(--bg2)"}`}>
              {m.reply && <div className="tw:mb-1 tw:border-0 tw:border-l-2 tw:border-solid tw:pl-2 tw:text-xs tw:opacity-70">{m.reply}</div>}
              {m.text}
            </div>
            <small className={`tw:flex tw:gap-2 tw:px-2 tw:text-xs tw:text-(--mu) ${m.from === me ? "tw:self-end" : "tw:self-start"}`}>
              {new Date(m.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              {m.from === me && <span title={m.at <= (meta[`read${theirs}`] ?? 0) ? "Read" : "Sent"} className={m.at <= (meta[`read${theirs}`] ?? 0) ? "tw:text-(--red)" : ""}>{m.at <= (meta[`read${theirs}`] ?? 0) ? "✓✓" : "✓"}</span>}
              <button type="button" className="tw:cursor-pointer tw:border-0 tw:bg-transparent tw:text-(--mu)" onClick={() => setReply(m.text.slice(0, 80))}>Reply</button>
            </small>
          </div>
        ))}
        <div ref={end} />
      </div>
      {reply && <button type="button" className="tw:cursor-pointer tw:truncate tw:border-0 tw:bg-(--bg2) tw:px-4 tw:py-2 tw:text-left tw:text-sm tw:text-(--mu)" onClick={() => setReply("")}>✕ Replying to: {reply}</button>}
      {error && <small role="alert" className="tw:px-4 tw:text-(--red)">{error}</small>}
      <form onSubmit={send} className="tw:flex tw:gap-2 tw:p-3">
        <input aria-label="Message" maxLength={2000} value={text} placeholder="Write a message" className="tw:min-w-0 tw:flex-1 tw:rounded-2xl tw:border tw:border-solid tw:border-(--ln) tw:bg-(--bg) tw:px-4 tw:py-3 tw:text-base tw:text-(--tx)"
          onChange={(e) => { setText(e.target.value); typing(true); clearTimeout(timer.current); timer.current = setTimeout(() => typing(false), 2000); }} />
        <button aria-label="Send" className="tw:cursor-pointer tw:rounded-full tw:border-0 tw:bg-(--red) tw:px-4 tw:text-white">➤</button>
      </form>
    </div>
  );
}
