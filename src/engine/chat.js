export default function initChat(ctx) {
const { CONFIG, $, $$, esc, reduce, lenis, LOGO, num, fmt, openFlow } = ctx;
/* ===== chat widget. Store iratandukanye na UI: kugira social media, simbuza ChatStore gusa (urugero Firestore) ===== */
(()=>{"use strict";
const ChatStore={ // API: list(room), send(msg)
 async list(room){try{return JSON.parse(localStorage.getItem("chat:"+room))||[]}catch(e){return[]}},
 async send(m){if(m.from==="me")fetch("/api/messages",{method:"POST",body:JSON.stringify({text:m.text,source:"chat"})}).catch(()=>{});const a=await this.list(m.room);a.push(m);try{localStorage.setItem("chat:"+m.room,JSON.stringify(a.slice(-200)))}catch(e){}return m}};
const ROOM="visitor";
const el=document.createElement("div");el.className="chat";
el.innerHTML=`<section class="chat__box" role="dialog" aria-label="Chat with Emery" hidden>
<header><img src="assets/images/emery.webp" alt=""><div><b>Emery</b><small>Automatic replies for now</small></div><button type="button" data-x aria-label="Close chat">×</button></header>
<div class="chat__log" aria-live="polite" data-lenis-prevent></div>
<div class="chat__quick"><button type="button">I need a website</button><button type="button">How much does it cost?</button></div>
<a class="chat__wa" target="_blank" rel="noopener" hidden>Continue on WhatsApp</a>
<form><input aria-label="Message" placeholder="Write a message" maxlength="500" autocomplete="off"><button aria-label="Send"><svg viewBox="0 0 24 24"><path d="M3 20l18-8L3 4v6l11 2-11 2z"/></svg></button></form></section>
<button type="button" class="chat__fab" aria-label="Open chat" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M4 4h16a2 2 0 012 2v9a2 2 0 01-2 2H10l-5 4v-4H4a2 2 0 01-2-2V6a2 2 0 012-2z"/></svg><i>1</i></button>`;
document.body.append(el);
const q=s=>el.querySelector(s),box=q(".chat__box"),log=q(".chat__log"),fab=q(".chat__fab"),input=q("input"),wa=q(".chat__wa");
const phone=(CONFIG.contact.whatsapp||CONFIG.contact.phone).replace(/\D/g,"");
function bubble(m){const d=document.createElement("div");d.className="msg "+(m.from==="me"?"out":"in");d.textContent=m.text;const t=document.createElement("small");t.textContent=new Date(m.at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});d.append(t);log.append(d);log.scrollTop=log.scrollHeight}
const msg=(from,text)=>({id:Date.now()+"-"+from,room:ROOM,from,text,at:Date.now()});
const reply=t=>/cost|price|angahe|giciro/i.test(t)?"Press “Need me?” to get an estimate step by step.":/web|app|site/i.test(t)?"Great. Press “Need me?” and choose your service.":"Thanks. This message is saved on your device only and has not reached Emery yet."+(phone?" Use WhatsApp below to send it.":"");
async function send(text){text=text.trim();if(!text)return;bubble(await ChatStore.send(msg("me",text)));
 if(phone){wa.hidden=false;wa.href="https://wa.me/"+phone+"?text="+encodeURIComponent(text)}
 const dots=document.createElement("div");dots.className="msg in dots";dots.innerHTML="<i></i><i></i><i></i>";log.append(dots);log.scrollTop=log.scrollHeight;
 setTimeout(async()=>{dots.remove();bubble(await ChatStore.send(msg("bot",reply(text))))},900)}
function toggle(open){box.hidden=!open;fab.setAttribute("aria-expanded",open);if(open){q(".chat__fab i").hidden=true;log.scrollTop=log.scrollHeight;input.focus()}else fab.focus()}
fab.onclick=()=>toggle(box.hidden);q("[data-x]").onclick=()=>toggle(false);
box.addEventListener("keydown",e=>{if(e.key==="Escape")toggle(false)});
q("form").onsubmit=e=>{e.preventDefault();send(input.value);input.value=""};
el.querySelectorAll(".chat__quick button").forEach(b=>b.onclick=()=>send(b.textContent));
ChatStore.list(ROOM).then(a=>a.length?a.forEach(bubble):bubble({from:"bot",text:"Hi! How can I help you?",at:Date.now()}));
})();

}
