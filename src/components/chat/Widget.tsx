"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signInAnonymously, updateProfile } from "firebase/auth";
import { chatReady, firebase } from "@/lib/firebase";
import Thread from "./Thread";

export default function Widget() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<{ uid: string; name: string } | null>(null);
  const [error, setError] = useState("");

  // Firebase remembers this device; the cookie keeps the visitor's name.
  useEffect(() => {
    if (!chatReady) return;
    return onAuthStateChanged(firebase().auth, (u) => {
      const name = u?.displayName || decodeURIComponent(document.cookie.match(/(?:^|; )visitor=([^;]*)/)?.[1] ?? "");
      setUser(u && name ? { uid: u.uid, name } : null);
    });
  }, []);
  if (!chatReady) return null;

  async function start(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name")).trim().slice(0, 40);
    if (!name) return;
    try {
      const { user: u } = await signInAnonymously(firebase().auth);
      await updateProfile(u, { displayName: name });
      document.cookie = `visitor=${encodeURIComponent(name)}; max-age=31536000; path=/; SameSite=Lax`;
      setUser({ uid: u.uid, name });
    } catch { setError("Chat is unavailable right now."); }
  }
  return (
    <>
      {open && (
        <div className="tw:fixed tw:bottom-24 tw:right-3 tw:z-50 tw:flex tw:h-[min(520px,70vh)] tw:w-[min(370px,calc(100vw-24px))] tw:flex-col tw:overflow-hidden tw:rounded-3xl tw:border tw:border-solid tw:border-(--ln) tw:bg-(--bg2) tw:text-(--tx) tw:shadow-2xl">
          {user ? <Thread uid={user.uid} me="visitor" name={user.name} /> : (
            <form onSubmit={start} className="tw:m-auto tw:grid tw:w-full tw:gap-3 tw:p-6">
              <b>Chat with Emery</b>
              <input name="name" required maxLength={40} placeholder="Your name" className="tw:rounded-2xl tw:border tw:border-solid tw:border-(--ln) tw:bg-(--bg) tw:p-3 tw:text-base tw:text-(--tx)" />
              <button className="tw:cursor-pointer tw:rounded-full tw:border-0 tw:bg-(--red) tw:p-3 tw:font-semibold tw:text-white">Start chat</button>
              <small className="tw:text-(--mu)">Your name and messages are saved so Emery can reply.</small>
              <small role="alert">{error}</small>
            </form>
          )}
        </div>
      )}
      <button aria-label={open ? "Close chat" : "Open chat"} onClick={() => setOpen(!open)} className="tw:fixed tw:bottom-5 tw:right-5 tw:z-50 tw:size-14 tw:cursor-pointer tw:rounded-full tw:border-0 tw:bg-(--red) tw:text-2xl tw:text-white tw:shadow-xl">{open ? "✕" : "💬"}</button>
    </>
  );
}
