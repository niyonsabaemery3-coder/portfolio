"use client";
import Inbox from "@/components/chat/Inbox";
import { chatReady } from "@/lib/firebase";
import { subscribe } from "@/lib/subscribe";
import { useCallback, useEffect, useState, type ReactNode } from "react";

type Row = Record<string, unknown>;
type Content = { aboutMe: string; contact: Row; socials: Row[]; journey: Row[]; projects: Row[]; certificates: Row[] };
type Msg = { id: string; text: string; source: string; at: number; read: boolean };

const card = "tw:rounded-3xl tw:border tw:border-solid tw:border-(--ln) tw:bg-(--bg2) tw:shadow-lg tw:shadow-black/10";
const input = "tw:box-border tw:w-full tw:rounded-xl tw:border tw:border-solid tw:border-(--ln) tw:bg-(--bg) tw:p-3 tw:text-(--tx) tw:outline-none tw:focus:border-(--red)";
const btn = "tw:inline-flex tw:cursor-pointer tw:items-center tw:justify-center tw:gap-2 tw:rounded-full tw:border tw:border-solid tw:border-(--ln) tw:bg-(--bg2) tw:px-4 tw:py-2.5 tw:text-sm tw:font-semibold tw:text-(--tx) tw:hover:border-(--red)";
const primary = `${btn} tw:border-(--red)! tw:bg-(--red)! tw:text-white!`;
const MENU = [["Home", "house"], ["Messages", "envelope"], ["Certificates", "certificate"], ["Projects", "diagram-project"]] as const;
const Icon = ({ n }: { n: string }) => <i className={`fa-solid fa-${n} tw:w-5 tw:text-center`} aria-hidden="true" />;
const Empty = ({ icon, text }: { icon: string; text: string }) => (
  <div className={`${card} tw:grid tw:justify-items-center tw:gap-3 tw:p-12 tw:text-(--mu)`}><span className="tw:text-3xl"><Icon n={icon} /></span>{text}</div>
);

/** Card grid with an inline editor, used for every kind of content. */
function List({ title, icon, rows, fields, onChange }: { title: string; icon: string; rows: Row[]; fields: string[]; onChange: (r: Row[]) => void }) {
  const [editing, setEditing] = useState<number | null>(null);
  const set = (i: number, k: string, v: unknown) => onChange(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const upload = async (i: number, file?: File) => {
    if (!file) return;
    const body = new FormData(); body.append("file", file);
    const r = await fetch("/api/upload", { method: "POST", body });
    if (r.ok) set(i, "img", (await r.json()).url); else alert(await r.text());
  };
  const src = (v: unknown) => String(v).replace(/^assets/, "/assets");
  return (
    <div className="tw:grid tw:gap-4">
      <div className="tw:flex tw:items-center tw:justify-between tw:gap-3">
        <b className="tw:text-lg">{title} <span className="tw:text-(--mu)">({rows.length})</span></b>
        <button className={primary} onClick={() => { onChange([...rows, {}]); setEditing(rows.length); }}><Icon n="plus" /> Add new</button>
      </div>
      {rows.length === 0 && <Empty icon={icon} text="Nothing here yet." />}
      <div className="tw:grid tw:grid-cols-[repeat(auto-fill,minmax(230px,1fr))] tw:gap-4">
        {rows.map((r, i) => editing === i ? (
          <div key={i} className={`${card} tw:col-span-full tw:grid tw:gap-3 tw:p-5 tw:md:grid-cols-2`}>
            {fields.map((f) => {
              const [key, label] = f.split(":");
              return (
                <label key={key} className="tw:grid tw:content-start tw:gap-1.5 tw:text-sm tw:text-(--mu)">{label}
                  <input className={input} value={Array.isArray(r[key]) ? (r[key] as string[]).join(",") : String(r[key] ?? "")}
                    onChange={(e) => set(i, key, key === "tech" ? e.target.value.split(",") : e.target.value)} />
                  {key === "img" && <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => upload(i, e.target.files?.[0])} />}
                </label>
              );
            })}
            <div className="tw:col-span-full"><button className={primary} onClick={() => setEditing(null)}><Icon n="check" /> Done</button></div>
          </div>
        ) : (
          <div key={i} className={`${card} tw:flex tw:flex-col tw:overflow-hidden`}>
            {fields.some((f) => f.startsWith("img")) && (r.img
              ? <img src={src(r.img)} alt="" onError={(e) => (e.currentTarget.style.visibility = "hidden")} className="tw:aspect-video tw:w-full tw:object-cover" />
              : <div className="tw:grid tw:aspect-video tw:place-items-center tw:bg-(--bg) tw:text-2xl tw:text-(--mu)"><Icon n="image" /></div>)}
            <div className="tw:flex tw:flex-1 tw:flex-col tw:gap-2 tw:p-4">
              <b>{String(r.n ?? r.t ?? r.desc ?? "New item")}</b>
              <small className="tw:flex-1 tw:break-words tw:text-(--mu)">{String(r.p ?? r.h ?? r.when ?? "")}</small>
              <div className="tw:flex tw:gap-2">
                <button className={btn} onClick={() => setEditing(i)}><Icon n="pen" /> Edit</button>
                <button className={btn} aria-label="Remove" onClick={() => { if (confirm("Remove this item?")) { setEditing(null); onChange(rows.filter((_, j) => j !== i)); } }}><Icon n="trash" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [auth, setAuth] = useState<boolean | null>(null);
  const [tab, setTab] = useState<string>("Home");
  const [open, setOpen] = useState(true);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [data, setData] = useState<Content | null>(null);
  const [note, setNote] = useState("");
  const [menu, setMenu] = useState(false);
  const [bell, setBell] = useState(false);
  const [light, setLight] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [onlyUnread, setOnlyUnread] = useState(false);
  const unread = msgs.filter((m) => !m.read).length;

  const refresh = useCallback(async () => {
    const r = await fetch("/api/messages");
    setAuth(r.status !== 401);
    if (r.ok) setMsgs(await r.json());
  }, []);
  useEffect(() => { refresh(); setOpen(innerWidth > 800); const q = new URLSearchParams(location.search).get("tab"); if (q) setTab(q); setLight(document.documentElement.dataset.theme === "light"); const seen = () => { if (!document.hidden) refresh(); }; document.addEventListener("visibilitychange", seen); return () => document.removeEventListener("visibilitychange", seen); }, [refresh]);
  useEffect(() => { if (auth) fetch("/api/content").then((r) => r.json()).then(setData); }, [auth]);
  useEffect(() => {
    document.title = unread ? `(${unread}) Dashboard` : "Dashboard";
    if (unread && "Notification" in window && Notification.permission === "granted") new Notification(`${unread} unread message(s)`);
  }, [unread]);

  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const r = await fetch("/api/login", { method: "POST", body: JSON.stringify({ user: f.get("user"), pass: f.get("pass") }) });
    if (r.ok) { setNote(""); refresh(); } else setNote((await r.json().catch(() => null))?.error ?? "Admin is not configured.");
  }
  async function saveAll() {
    const r = await fetch("/api/content", { method: "PUT", body: JSON.stringify(data) });
    if (r.ok) setDirty(false);
    setNote(r.ok ? "Saved. Your website is updated." : "Not saved. Sign in again or check storage.");
  }
  const message = async (method: string, id: string) => { await fetch("/api/messages", { method, body: JSON.stringify({ id }) }); refresh(); };
  const theme = (on: boolean) => {
    setLight(on);
    document.documentElement.dataset.theme = on ? "light" : "";
    localStorage.setItem("theme", on ? "light" : "dark");
  };
  const signOut = async () => { await fetch("/api/login", { method: "DELETE" }); setMenu(false); setAuth(false); };
  const shell = "tw:min-h-screen tw:bg-(--bg) tw:text-(--tx)";
  if (auth === null) return <div className={shell} />;
  if (!auth) return (
    <div className={`${shell} tw:grid tw:place-items-center tw:p-4!`}>
      <form onSubmit={login} className={`${card} tw:grid tw:w-full tw:max-w-sm tw:gap-3`}>
        <b className="tw:flex tw:items-center tw:gap-2"><img src="/assets/images/logo.webp" alt="" width={36} height={36} /> Sign in</b>
        <input className={input} name="user" placeholder="Username" autoComplete="username" required />
        <input className={input} name="pass" type="password" placeholder="Password" autoComplete="current-password" required />
        <button className={primary}><Icon n="lock" /> Sign in</button>
        <small role="alert">{note}</small>
      </form>
    </div>
  );

  const edit = (patch: Partial<Content>) => { if (data) { setData({ ...data, ...patch }); setDirty(true); setNote(""); } };
  const go = (name: string) => { setTab(name); setMenu(false); setBell(false); };
  const enable = async () => setNote(await subscribe(true));
  const shown = onlyUnread ? msgs.filter((m) => !m.read) : msgs;
  const item = (active: boolean) => `tw:flex tw:cursor-pointer tw:items-center tw:gap-3 tw:rounded-2xl tw:border-0 tw:border-l-4 tw:border-solid tw:px-4 tw:py-3.5 tw:text-left tw:font-semibold ${active ? "tw:border-(--red) tw:bg-(--red)/15 tw:text-(--red)" : "tw:border-transparent tw:bg-transparent tw:text-(--mu) tw:hover:text-(--tx)"}`;
  const stats: [string, number, string, string][] = [
    ["Messages received", msgs.length, "envelope", "Messages"], ["Unread messages", unread, "bell", "Messages"],
    ["Certificates", data?.certificates.length ?? 0, "certificate", "Certificates"], ["Projects", data?.projects.filter((p) => !p.more).length ?? 0, "diagram-project", "Projects"],
  ];
  const todo = data?.projects.filter((p) => !p.more && (!p.img || !p.p || p.p === "Add a short description.")) ?? [];
  const panel = (title: string, children: ReactNode) => <div className={`${card} tw:grid tw:content-start tw:gap-3 tw:p-5`}><b>{title}</b>{children}</div>;

  return (
    <div className={`${shell} tw:flex`}>
      <div className={`tw:sticky tw:top-0 tw:flex tw:h-screen tw:shrink-0 tw:flex-col tw:gap-2 tw:border-0 tw:border-r tw:border-solid tw:border-(--ln) tw:bg-(--bg2) tw:p-3 ${open ? "tw:w-64" : "tw:w-20"} tw:max-md:fixed tw:max-md:inset-x-0 tw:max-md:bottom-0 tw:max-md:top-auto tw:max-md:z-30 tw:max-md:h-auto tw:max-md:w-full tw:max-md:flex-row tw:max-md:justify-around tw:max-md:border-t`}>
        <div className="tw:mb-4 tw:flex tw:items-center tw:gap-3 tw:p-1 tw:max-md:hidden"><img src="/assets/images/logo.webp" alt="" width={44} height={44} />{open && <b className="tw:text-lg">Admin Panel</b>}</div>
        {MENU.map(([name, icon]) => (
          <button key={name} title={name} className={item(tab === name)} onClick={() => go(name)}>
            <Icon n={icon} />{open && <span className="tw:max-md:hidden">{name}</span>}
            {name === "Messages" && unread > 0 && <span className="tw:ml-auto tw:rounded-full tw:bg-(--red) tw:px-2 tw:text-xs tw:text-white">{unread}</span>}
          </button>
        ))}
        <div className="tw:mt-auto tw:flex tw:flex-wrap tw:gap-2 tw:max-md:hidden">
          <button className={btn} aria-label="Collapse menu" onClick={() => setOpen(!open)}><Icon n={open ? "angles-left" : "angles-right"} /></button>
          <button className={item(false)} title="Log out" onClick={signOut}><Icon n="right-from-bracket" />{open && "Log out"}</button>
        </div>
      </div>

      <div className="tw:mx-auto tw:grid tw:min-w-0 tw:max-w-6xl tw:flex-1 tw:content-start tw:gap-6 tw:p-4 tw:max-md:pb-28 tw:md:p-8">
        <div className="tw:flex tw:flex-wrap tw:items-start tw:justify-between tw:gap-3">
          <div><h1 className="tw:text-3xl tw:font-bold">{tab === "Home" ? "Dashboard" : tab}</h1><p className="tw:text-(--mu)">Welcome back, Emery</p></div>
          <div className="tw:relative tw:ml-auto tw:flex tw:items-center tw:gap-2">
            <button className={btn} aria-label="Switch theme" onClick={() => theme(!light)}><Icon n={light ? "moon" : "sun"} /></button>
            <button className={`${btn} tw:relative`} aria-label="Notifications" aria-expanded={bell} onClick={() => { setBell(!bell); setMenu(false); }}>
              <Icon n="bell" />{unread > 0 && <span className="tw:absolute tw:-right-1 tw:-top-1 tw:rounded-full tw:bg-(--red) tw:px-1.5 tw:text-xs tw:text-white">{unread}</span>}
            </button>
            {bell && (
              <div className={`${card} tw:absolute tw:right-0 tw:top-full tw:z-20 tw:mt-2 tw:grid tw:w-72 tw:max-w-[88vw] tw:gap-1 tw:p-3`}>
                <b>Notifications</b>
                {unread === 0 && <small className="tw:text-(--mu)">You are all caught up.</small>}
                {msgs.filter((m) => !m.read).slice(0, 4).map((m) => (
                  <button key={m.id} className={item(false)} onClick={() => go("Messages")}><Icon n="envelope" /><span className="tw:min-w-0 tw:truncate">{m.text}</span></button>
                ))}
                <button className={btn} onClick={enable}>Turn on phone alerts</button>
              </div>
            )}
            <button className={btn} aria-expanded={menu} onClick={() => { setMenu(!menu); setBell(false); }}>
              <img src="/assets/images/emery.webp" alt="" className="tw:size-8 tw:rounded-full tw:bg-(--bg) tw:object-cover tw:object-top" /> <span className="tw:max-sm:hidden">Emery</span> <Icon n="chevron-down" />
            </button>
            {menu && (
              <div className={`${card} tw:absolute tw:right-0 tw:top-full tw:z-10 tw:mt-2 tw:grid tw:w-48 tw:p-2`}>
                <button className={item(false)} onClick={() => go("Profile")}><Icon n="user" /> Profile</button>
                <button className={item(false)} onClick={() => go("Settings")}><Icon n="gear" /> Settings</button>
                <button className={item(false)} onClick={signOut}><Icon n="right-from-bracket" /> Log out</button>
              </div>
            )}
          </div>
        </div>

        {tab === "Home" && (<>
          <div className="tw:grid tw:grid-cols-[repeat(auto-fit,minmax(190px,1fr))] tw:gap-4">
            {stats.map(([label, n, icon, to]) => (
              <button key={label} onClick={() => go(to)} className={`${card} tw:flex tw:cursor-pointer tw:justify-between tw:p-6 tw:text-left tw:text-(--tx) tw:hover:border-(--red)`}>
                <span><b className="tw:block tw:text-4xl">{n}</b><span className="tw:text-sm tw:text-(--mu)">{label}</span></span>
                <span className="tw:grid tw:size-12 tw:place-items-center tw:rounded-2xl tw:bg-(--red)/15 tw:text-(--red)"><Icon n={icon} /></span>
              </button>
            ))}
          </div>
          <div className="tw:grid tw:gap-4 tw:lg:grid-cols-[2fr_1fr]">
            {panel("Recent messages", msgs.length === 0 ? <span className="tw:text-(--mu)">No messages yet.</span> : msgs.slice(0, 5).map((m) => (
              <button key={m.id} onClick={() => go("Messages")} className="tw:flex tw:cursor-pointer tw:gap-3 tw:border-0 tw:border-t tw:border-solid tw:border-(--ln) tw:bg-transparent tw:py-3 tw:text-left tw:text-(--tx)">
                <span className="tw:min-w-0 tw:flex-1 tw:truncate">{m.text}</span><small className="tw:text-(--mu)">{new Date(m.at).toLocaleDateString()}</small>
              </button>
            )))}
            <div className="tw:grid tw:content-start tw:gap-4">
              {panel("Quick actions", <>
                <button className={btn} onClick={() => go("Projects")}><Icon n="plus" /> Add project</button>
                <button className={btn} onClick={() => go("Certificates")}><Icon n="plus" /> Add certificate</button>
                <a className={`${btn} tw:no-underline`} href="/" target="_blank"><Icon n="arrow-up-right-from-square" /> View website</a>
              </>)}
              {panel("Needs attention", todo.length === 0 ? <span className="tw:text-(--mu)">All projects are complete.</span> : todo.map((p, i) => (
                <small key={i}><Icon n="triangle-exclamation" /> {String(p.n)}: missing {p.img ? "description" : "image"}</small>
              )))}
            </div>
          </div>
        </>)}

        {tab === "Messages" && chatReady && <Inbox />}
        {tab === "Messages" && (<>
          <b>Contact form messages</b>
          <div className="tw:flex tw:gap-2">
            <button className={onlyUnread ? btn : primary} onClick={() => setOnlyUnread(false)}>All ({msgs.length})</button>
            <button className={onlyUnread ? primary : btn} onClick={() => setOnlyUnread(true)}>Unread ({unread})</button>
          </div>
          {shown.length === 0 && <Empty icon="inbox" text="No messages here." />}
          {shown.map((m) => (
            <details key={m.id} className={`${card} tw:p-4`} onToggle={(e) => e.currentTarget.open && !m.read && message("PATCH", m.id)}>
              <summary className="tw:flex tw:cursor-pointer tw:items-center tw:gap-3">
                <span className="tw:grid tw:size-10 tw:shrink-0 tw:place-items-center tw:rounded-full tw:bg-(--red)/15 tw:text-(--red)"><Icon n={m.source === "chat" ? "comment" : "envelope"} /></span>
                <span className={`tw:min-w-0 tw:flex-1 tw:truncate ${m.read ? "tw:text-(--mu)" : "tw:font-bold"}`}>{m.text}</span>
                <small className="tw:text-(--mu)">{new Date(m.at).toLocaleString()}</small>
              </summary>
              <p className="tw:my-4 tw:whitespace-pre-wrap tw:break-words">{m.text}</p>
              <button className={btn} onClick={() => confirm("Delete this message?") && message("DELETE", m.id)}><Icon n="trash" /> Delete</button>
            </details>
          ))}
        </>)}

        {data && tab === "Projects" && <List key="p" title="Projects" icon="diagram-project" rows={data.projects} onChange={(projects) => edit({ projects })}
          fields={["n:Name", "p:Description", "tech:Technologies (comma separated)", "live:Live link", "gh:GitHub link", "img:Image"]} />}
        {data && tab === "Certificates" && <List key="c" title="Certificates" icon="certificate" rows={data.certificates} onChange={(certificates) => edit({ certificates })} fields={["desc:Title", "img:Image"]} />}
        {data && tab === "Profile" && (<>
          <div className={`${card} tw:flex tw:items-center tw:gap-4 tw:p-6`}>
            <img src="/assets/images/emery.webp" alt="" className="tw:size-20 tw:rounded-full tw:bg-(--bg) tw:object-cover tw:object-top" />
            <div><b className="tw:text-xl">Niyonsaba Emery</b><p className="tw:text-(--mu)">Software Developer</p></div>
          </div>
          <label className={`${card} tw:grid tw:gap-2 tw:p-5`}>About me<textarea className={input} rows={4} value={data.aboutMe} onChange={(e) => edit({ aboutMe: e.target.value })} /></label>
          <div className={`${card} tw:grid tw:gap-3 tw:p-5 tw:md:grid-cols-2`}>{["phone", "whatsapp"].map((k) => (
            <label key={k} className="tw:grid tw:gap-1.5 tw:capitalize">{k}<input className={input} value={String(data.contact[k] ?? "")} onChange={(e) => edit({ contact: { ...data.contact, [k]: e.target.value } })} /></label>))}</div>
          <List title="Social links" icon="link" rows={data.socials} onChange={(socials) => edit({ socials })} fields={["n:Network", "h:Label", "u:Link"]} />
          <List title="Journey" icon="route" rows={data.journey} onChange={(journey) => edit({ journey })} fields={["when:When", "t:Title", "p:Details"]} />
        </>)}
        {tab === "Settings" && (<>
          {panel("Appearance", <div className="tw:flex tw:gap-2">
            <button className={light ? btn : primary} onClick={() => theme(false)}><Icon n="moon" /> Dark</button>
            <button className={light ? primary : btn} onClick={() => theme(true)}><Icon n="sun" /> Light</button>
          </div>)}
          {panel("Notifications", <div><button className={btn} onClick={enable}><Icon n="bell" /> Allow browser notifications</button></div>)}
        </>)}

        {(dirty || note) && (
          <div className={`${card} tw:sticky tw:bottom-4 tw:flex tw:items-center tw:justify-between tw:gap-3 tw:p-4`}>
            <span role="status">{note || "You have unsaved changes."}</span>
            {dirty && <button className={primary} onClick={saveAll}><Icon n="floppy-disk" /> Save changes</button>}
          </div>
        )}
      </div>
    </div>
  );
}
