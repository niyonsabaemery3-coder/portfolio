import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { CONFIG } from "../data/config";

export default function initCore() {
Object.assign(window, { gsap, ScrollTrigger, Lenis });
/* ===== helpers ===== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
let lenis=null;
/* ===== render static sections ===== */
const rep=(h,n)=>h.repeat(Math.max(1,Math.ceil(10/n))),trk=(h,n,d)=>`<div class="trk" style="--d:${d}s">${rep(h,n)}${rep(h,n)}</div>`;
$("#stackC").innerHTML=CONFIG.stack.map((s,i)=>`<div class="row"><b class="rl">${esc(s.g)}</b><div class="mq">${trk(s.i.map(([n,l])=>`<span class="tag ${l}">${esc(n)}</span>`).join(""),s.i.length,30+i*6)}</div></div>`).join("");
$("#journeyC").insertAdjacentHTML("beforeend",CONFIG.journey.map(j=>`<div class="it rv"><div class="when">${esc(j.when)}</div><h3>${esc(j.t)}</h3><p class="ph">${esc(j.p)}</p></div>`).join(""));

{const v=CONFIG.services.filter(s=>s.on);$("#buildC").innerHTML=trk(v.map(s=>`<span class="tag">${esc(s.name)}</span>`).join(""),v.length,45)}
const LOGO={
Instagram:`<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#feda75"/><stop offset=".3" stop-color="#fa7e1e"/><stop offset=".55" stop-color="#d62976"/><stop offset=".8" stop-color="#962fbf"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><rect width="24" height="24" rx="6.5" fill="url(#ig)"/><rect x="5" y="5" width="14" height="14" rx="4.2" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.4" cy="7.6" r="1.05" fill="#fff"/></svg>`,
Facebook:`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1877F2"/><path fill="#fff" d="M13.4 24v-8.8h2.9l.5-3.4h-3.4V9.6c0-1 .5-1.8 1.9-1.8h1.6V4.9c-.3 0-1.3-.2-2.5-.2-2.6 0-4.2 1.5-4.2 4.3v2.8H7.3v3.4h2.9V24h3.2z"/></svg>`,
GitHub:`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2 0-.4-.5-1.6.2-3.2 0 0 1-.3 3.3 1.2a11.500 11.500 0 0 1 6 0c2.300-1.500 3.300-1.200 3.300-1.200.7 1.600.2 2.800.1 3.200.8.8 1.200 1.900 1.200 3.200 0 4.600-2.800 5.600-5.500 5.900.4.400.8 1.100.8 2.200v3.300c0 .3.2.7.8.6A12 12 0 0 0 12 .3z"/></svg>`,
LinkedIn:`<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="5" fill="#0A66C2"/><circle cx="7.200" cy="7.300" r="1.700" fill="#fff"/><rect x="5.700" y="9.700" width="3" height="8.800" fill="#fff"/><path fill="#fff" d="M10.700 9.700h2.800v1.200c.5-.9 1.600-1.400 2.800-1.400 3 0 3.600 2 3.600 4.500v4.500h-3v-4c0-1 0-2.300-1.400-2.300s-1.700 1.100-1.700 2.200v4.100h-3.100z"/></svg>`,
Email:`<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#e5192b"/><rect x="4.500" y="6.500" width="15" height="11" rx="2" fill="none" stroke="#fff" stroke-width="1.700"/><path d="M5 8l7 5.500L19 8" fill="none" stroke="#fff" stroke-width="1.700" stroke-linejoin="round"/></svg>`};
const num=v=>v.replace(/\D/g,"");
LOGO.WhatsApp=`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#25D366"/><path d="M12 5a7 7 0 0 0-6 10.500L5 19l3.600-.9A7 7 0 1 0 12 5z" fill="none" stroke="#fff" stroke-width="1.600"/><path fill="#fff" d="M9.400 8.600c.4-.2.8-.1 1 .4l.6 1.400-.6.8c.6 1.200 1.400 2 2.600 2.500l.7-.8 1.500.7c.2 1-.7 1.700-1.600 1.700-2.500-.2-5-2.900-5-5 0-.7.3-1.400.8-1.700z"/></svg>`;
LOGO.Phone=`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#e5192b"/><path fill="#fff" d="M8.200 6h2l1 3-1.300 1a8 8 0 0 0 4.100 4.100l1-1.300 3 1v2c0 .8-.7 1.400-1.500 1.300C11 16.600 7.400 13 6.900 7.500 6.800 6.700 7.400 6 8.200 6z"/></svg>`;
$("#yr").textContent="© "+new Date().getFullYear()+" Niyonsaba Emery";
/* ===== smooth scroll + reveal ===== */
if(window.gsap&&window.ScrollTrigger&&!reduce){
 gsap.registerPlugin(ScrollTrigger);
 if(window.Lenis){lenis=new Lenis({lerp:.1});lenis.on("scroll",ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
 gsap.from("#ht b",{yPercent:110,duration:.9,stagger:.12,ease:"power4.out"});
 gsap.from(".flt img",{y:70,opacity:0,duration:1,delay:.2,ease:"power3.out"});
 gsap.from(".hero .role,.hero .cta",{opacity:0,y:20,duration:.7,stagger:.1,delay:.5});
 ScrollTrigger.batch(".rv",{start:"top 88%",once:true,onEnter:b=>gsap.fromTo(b,{opacity:0,y:30},{opacity:1,y:0,duration:.6,stagger:.08,overwrite:true})});
 gsap.set(".rv",{opacity:0});
 gsap.from(".tline",{scaleY:0,ease:"none",scrollTrigger:{trigger:"#journeyC",start:"top 70%",end:"bottom 70%",scrub:true}});
}
$$('a[href^="#"]').forEach(a=>a.addEventListener("click",e=>{const t=$(a.getAttribute("href"));if(!t)return;e.preventDefault();lenis?lenis.scrollTo(t):t.scrollIntoView({behavior:reduce?"auto":"smooth"})}));
/* ===== projects: tilted orbit, then each card flies into the grid in queue order ===== */
const P=CONFIG.projects,ring=$("#ring"),psec=$("#projects"),stick=$(".stick"),shot=u=>"https://s0.wp.com/mshots/v1/"+encodeURIComponent(u)+"?w=900&h=560";
psec.style.setProperty("--n",P.length);
const href=p=>p.live||p.gh,tg=p=>href(p)?`a href="${esc(href(p))}" target="_blank" rel="noopener"`:"div",tc=p=>href(p)?"a":"div";
// preview: 1) p.img (screenshot yawe) 2) screenshot y'urubuga ruri live 3) igishushanyo
const pic=p=>`<div class="shot"><div class="mock" aria-hidden="true"><u></u><b></b><s></s><s></s><s></s></div>${p.img?`<img class="ok" alt="Preview of ${esc(p.n)}" src="${esc(p.img)}" onerror="if(this.dataset.fallback){this.src=this.dataset.fallback;delete this.dataset.fallback}else this.remove()">`:p.live?`<img loading="lazy" decoding="async" alt="Preview of ${esc(p.n)}" src="${p.img||shot(p.live)}" data-fallback="${shot(p.live)}" onload="shotCheck(this)" onerror="this.remove()">`:""}</div>`;
// mshots ibanza gutanga ifoto ya "loading" (400px): twongera kugerageza
window.shotCheck=i=>{if(i.naturalWidth>400){i.classList.add("ok");return}const n=+i.dataset.n||0;if(n<6){i.dataset.n=n+1;setTimeout(()=>{i.src=i.src.split("&r=")[0]+"&r="+(n+1)},3000+n*2000)}};
ring.innerHTML=`<div class="orbit">`+P.map(p=>`<${tg(p)} class="rc">${pic(p)}<div class="pb"><b>${esc(p.n)}</b><span>${p.live?"Open":p.gh?"GitHub":"No link"}</span></div></${tc(p)}>`).join("")+`</div>`;
$("#pgrid").innerHTML=P.map(()=>`<div class="slot"></div>`).join("");
const cards=$$(".rc",ring),orbit=$(".orbit",ring),n=P.length,TILT=innerWidth<=820?10:16,ST=.22,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t*t*(3-2*t);
let slots=[],R=380,cur=-1;
function info(i){if(i===cur)return;cur=i;const p=P[i];$("#rinfo").innerHTML=`<h3>${esc(p.n)}</h3><p>${esc(p.p)}</p>${p.tech.length?`<div class="tags">${p.tech.map(t=>`<span class="tag">${esc(t)}</span>`).join("")}</div>`:""}`}
function measure(){
 const m=innerWidth<=820,W=m?Math.min(230,innerWidth*.52,innerHeight*.3):Math.min(380,innerWidth*.62);ring.style.setProperty("--cw",W+"px");R=m?innerWidth*.3:Math.min(innerWidth*.36,420);$("#pgrid").style.top=ring.offsetTop+"px";
 const H=cards[0].offsetHeight||W*.72,sl=$$(".slot");sl.forEach(x=>x.style.aspectRatio=W+"/"+H);
 const rr=ring.getBoundingClientRect(),cx=rr.left+rr.width/2,cy=rr.top+rr.height/2;
 slots=sl.map(x=>{const r=x.getBoundingClientRect();return{dx:r.left+r.width/2-cx,dy:r.top+r.height/2-cy,sc:r.width/W}})}
function ringUpdate(){
 const max=psec.offsetHeight-innerHeight,p=clamp(-psec.getBoundingClientRect().top/max),rp=clamp(p/.55)*(n-1),q=clamp((p-.6)/.34),te=TILT*(1-ease(q));
 orbit.style.transform=`rotateX(${-te}deg)`;
 cards.forEach((c,i)=>{const a=(i-rp)*360/n,cs=Math.cos(a*Math.PI/180),t=ease(clamp(q*(1+ST*(n-1))-i*ST)),r=R*(1-t),s=slots[i]||{dx:0,dy:0,sc:1};
  c.style.transform=`translate(-50%,-50%) translateZ(${-r}px) rotateY(${a}deg) translateZ(${r}px) rotateY(${-a}deg) rotateX(${te}deg) translate(${s.dx*t}px,${s.dy*t}px) scale(${1+(s.sc-1)*t})`;
  const o=.4+.6*(cs+1)/2;c.style.opacity=o+(1-o)*t;c.style.pointerEvents=(t>.95||(q===0&&cs>.8))?"auto":"none"});
 $("#rinfo").style.opacity=1-clamp(q*4);$("#phint").textContent=q>.02?"All my sites in one place. Tap a card to open it.":"Scroll down. The sites orbit, then line up in a grid.";
 info(Math.round(rp))}
if(reduce){stick.classList.add("flatmode");psec.style.height="auto";stick.style.cssText="position:static;height:auto;min-height:100vh";$("#pgrid").replaceChildren(...cards);$("#phint").textContent="Tap a card to open the site.";info(0)}
else{measure();ringUpdate();addEventListener("scroll",ringUpdate,{passive:true});addEventListener("resize",()=>{measure();ringUpdate()});addEventListener("load",()=>{measure();ringUpdate()})}
if(!reduce&&matchMedia("(hover:hover)").matches){const pw=$(".pwrap");addEventListener("pointermove",e=>{pw.style.setProperty("--ry",(e.clientX/innerWidth-.5)*12+"deg");pw.style.setProperty("--rx",-(e.clientY/innerHeight-.5)*6+"deg")})}
/* tilt cards */
if(!reduce)document.addEventListener("pointermove",e=>{const c=e.target.closest&&e.target.closest(".tilt");if(!c)return;const b=c.getBoundingClientRect();c.style.setProperty("--ry",((e.clientX-b.left)/b.width-.5)*10+"deg");c.style.setProperty("--rx",-((e.clientY-b.top)/b.height-.5)*10+"deg")});
document.addEventListener("pointerout",e=>{const c=e.target.closest&&e.target.closest(".tilt");if(c){c.style.setProperty("--rx","0deg");c.style.setProperty("--ry","0deg")}});

/* ===== NEED ME? popup card ===== */
const F={step:1,sel:new Set(),tier:{},d:{},err:{},custom:false,done:false,ok:false,max:1};
const STEPS=["Services","Details","Estimate","Your info","Review"];
const svc=id=>CONFIG.services.find(s=>s.id===id);
const EXTRA={"Online shop":["Product catalog","Cart and orders","Online payments"],"School or institution":["Results","Announcements","Admissions form"],"Portfolio":["Project pages"],"Blog":["Comments","Search"],"Booking or ordering":["Calendar","Online payments"],"Learning platform":["Quizzes","Progress tracking"]};
const val=(id,k)=>F.d[id+"."+k];
// ibibazo biterwa n'ibyo umuntu yahisemo mbere
function qsOf(id){const out=[];svc(id).qs.forEach(q=>{
 if(q.k==="features"){const kind=val(id,"kind");if(!kind)return;out.push({...q,l:"Features for: "+kind,o:[...new Set([...(EXTRA[kind]||[]),...q.o])]})}
 else out.push(q);
 if(q.k==="state"&&val(id,"state")==="Existing project")out.push({k:"link",l:"Link or description of the existing project",t:"area"})});return out}
const feats=id=>val(id,"features")||[];
const tierList=id=>{const l=CONFIG.tiers.filter(t=>svc(id).prices[t.id]);return l.length?l:[CONFIG.tiers[0]]};
const recommend=id=>tierList(id)[0].id;
const price=(id,t)=>svc(id).prices[t.id]||0;
const label=n=>n?fmt(n):"Price on request";
const fmt=n=>CONFIG.currency+" "+Math.round(n).toLocaleString("en-US");
const tierOf=id=>tierList(id).find(t=>t.id===F.tier[id])||tierList(id)[0];
const est=()=>{let lo=0;F.sel.forEach(id=>lo+=price(id,tierOf(id)));return[lo,lo]};
const CK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const reqQ=k=>k==="kind"||k==="purpose",empty=v=>Array.isArray(v)?!v.length:!(v||"").trim();
const fld=(n,l,t,o={})=>`<label class="f fx${F.err[n]?" bad":""}" data-f="${n}">${t==="area"?`<textarea name="${n}" rows="3" placeholder="${esc(o.ph||" ")}">${esc(F.d[n])}</textarea>`:`<input name="${n}" type="${o.type||"text"}" value="${esc(F.d[n])}" placeholder="${esc(o.ph||" ")}">`}<span class="fl">${esc(l)}${o.req?" <em>*</em>":" <small>(optional)</small>"}</span><b class="er">${esc(F.err[n]||"")}</b></label>`;
const lst=(n,l,o,multi,req)=>`<div class="f${F.err[n]?" bad":""}" data-f="${n}"><span class="fl">${esc(l)}${req?" <em>*</em>":" <small>(optional)</small>"}</span><div class="opts">${o.map(x=>{const on=multi?(F.d[n]||[]).includes(x):F.d[n]===x;return`<button type="button" class="opt${on?" on":""}" data-opt="${n}" data-v="${esc(x)}" data-m="${multi?1:0}" role="${multi?"checkbox":"radio"}" aria-checked="${on}"><i class="cc">${CK}</i><span><b>${esc(x)}</b></span></button>`}).join("")}</div><b class="er">${esc(F.err[n]||"")}</b></div>`;
function s1(){
 return`<h3>What do you need?</h3><p class="hint">Pick one or more.</p><div class="f${F.err.sel?" bad":""}" data-f="sel"><div class="opts">${CONFIG.services.filter(s=>s.on).map(s=>`<button type="button" class="opt${F.sel.has(s.id)?" on":""}" data-svc="${s.id}" role="checkbox" aria-checked="${F.sel.has(s.id)}"><i class="cc">${CK}</i><span><b>${esc(s.name)}</b><small>${esc(s.desc)}</small></span></button>`).join("")}</div><b class="er">${esc(F.err.sel||"")}</b></div>`}
function s2(){return`<h3>Tell me about it</h3><p class="hint">A few quick questions for each service.</p>`+[...F.sel].map(id=>{const s=svc(id);return`<fieldset class="fs"><legend>${esc(s.name)}</legend>${qsOf(id).map(q=>{const k=id+"."+q.k;return q.t==="select"?lst(k,q.l,q.o,0,reqQ(q.k)):q.t==="chips"?lst(k,q.l,q.o,1,0):fld(k,q.l,q.t,{req:reqQ(q.k)})}).join("")}</fieldset>`}).join("")}
const totHTML=()=>{const[lo,hi]=est();return`<div class="hint" style="margin:0">Total (services priced on request not included)</div><div class="n">${label(lo)}</div>`};
function s3(){return`<h3>Estimated price</h3><p class="hint">Choose a package for each service.</p>`+[...F.sel].map(id=>{const s=svc(id);return`<fieldset class="fs"><legend>${esc(s.name)}</legend><p class="hint">Based on: ${esc([val(id,"kind"),feats(id).length+" features",val(id,"state"),val(id,"time")].filter(Boolean).join(", "))}</p><div class="opts one">${tierList(id).map(t=>{const on=tierOf(id).id===t.id;return`<button type="button" class="opt${on?" on":""}" data-tier="${id}:${t.id}" role="radio" aria-checked="${on}"><i class="cc">${CK}</i><span><b>${esc(t.name)}: ${label(price(id,t))}</b><small>${esc(t.inc.join(", "))}</small></span></button>`}).join("")}</div></fieldset>`}).join("")+`<div class="total" id="tot">${totHTML()}</div><div class="note">${CONFIG.pricesAreConfirmed?"":"These prices are placeholders for now. "}This is an estimate, not a final quote. The final price depends on your project and our agreement. Hosting, domain names and extra features may cost more.</div><button type="button" class="opt${F.custom?" on":""}" data-custom="1" role="checkbox" aria-checked="${F.custom}"><i class="cc">${CK}</i><span><b>I would like a custom quote instead</b></span></button>`}
function s4(){const names=[...F.sel].map(i=>svc(i).name).join(", ");return`<h3>Your details</h3><p class="hint">Fields marked * are required.</p><div class="f2">${fld("c.name","Full name","text",{req:1})}${fld("c.email","Email address","text",{req:1,type:"email"})}${fld("c.phone","Phone number","tel",{req:1,ph:"+250 ..."})}<label class="f fx"><input value="${esc(names)}" placeholder=" " readonly><span class="fl">Selected service <em>*</em></span></label></div>${fld("c.desc","Project description","area",{req:1,ph:"I need "+[...F.sel].map(i=>(val(i,"kind")||svc(i).name)+(feats(i).length?" with "+feats(i).join(", "):"")).join("; ")})}<div class="f2">${fld("c.org",[...F.sel].some(i=>i==="school"||val(i,"kind")==="School or institution")?"School name":"Company or organization","text")}${fld("c.budget","Preferred budget","text")}</div>`}
const dl=a=>`<dl>${a.filter(x=>x[1]&&x[1].length).map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(Array.isArray(v)?v.join(", "):v)}</dd>`).join("")}</dl>`;
function summary(){const[lo,hi]=est(),c=n=>F.d["c."+n];return[
 ["Client information",4,[["Name",c("name")],["Email",c("email")],["Phone",c("phone")],["Organization",c("org")]]],
 ...[...F.sel].map(id=>{const s=svc(id);return[s.name+" ("+tierOf(id).name+")",2,qsOf(id).map(q=>[q.l,F.d[id+"."+q.k]])]}),
 ["Project description",4,[["Description",c("desc")],["Budget",c("budget")]]],
 ["Estimate",3,[["Range",fmt(lo)+" to "+fmt(hi)],["Quotation",F.custom?"Custom quote requested":"Standard estimate"],["Status",CONFIG.pricesAreConfirmed?"Estimate only":"Placeholder prices, not final"]]]]}
function s5(){return`<h3>Review your request</h3><p class="hint">Check everything. Use Edit to change anything.</p>`+summary().map(([t,st,rows])=>`<div class="sum"><h4>${esc(t)}<button type="button" data-go="${st}">Edit</button></h4>${dl(rows)}</div>`).join("")}
const sDone=()=>`<div class="done"><svg viewBox="0 0 90 90" fill="none"><circle cx="45" cy="45" r="42" stroke="#e5192b" stroke-width="3"/><path d="M26 47l14 14 25-30" stroke="#e5192b" stroke-width="5"/></svg><h3>Request prepared</h3><p class="hint">${CONFIG.contact.phone||CONFIG.contact.whatsapp?"Send it to me on WhatsApp to finish.":"Nothing has been sent yet. Copy the summary and share it."}</p>${CONFIG.contact.phone||CONFIG.contact.whatsapp?'<button class="btn red" data-wa="1">Send on WhatsApp</button>':""}<button class="btn red" data-copy="1">Copy request summary</button><button class="btn" data-close="1">Close</button></div>`;
function check(st){const e={};
 if(st===1&&!F.sel.size)e.sel="Choose at least one service.";
 if(st===2)F.sel.forEach(id=>qsOf(id).forEach(q=>{const k=id+"."+q.k;if(reqQ(q.k)&&empty(F.d[k]))e[k]=q.t==="area"?"Please write a short answer.":"Please choose an option."}));
 if(st===4){const g=n=>(F.d["c."+n]||"").trim();
  if(g("name").length<2)e["c.name"]="Enter your full name.";
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(g("email")))e["c.email"]="Enter a valid email, like name@example.com.";
  if(!/^\+?[\d\s-]{8,}$/.test(g("phone")))e["c.phone"]="Enter a phone number with at least 8 digits.";
  if(g("desc").length<20)e["c.desc"]="Describe your project in at least 20 characters."}
 return e}
const complete=st=>!Object.keys(check(st)).length;
function trail(){if(!F.sel.size)return"";const c=[...F.sel].map(i=>[svc(i).name,val(i,"kind"),feats(i).length&&feats(i).length+" features",F.step>2&&tierOf(i).name].filter(Boolean).join(" / "));if(F.step>2)c.push(label(est()[0]));return`<div class="trail" aria-label="Your choices so far">${c.map(x=>`<span>${esc(x)}</span>`).join("")}</div>`}
const save=()=>{try{F.done?localStorage.removeItem("needme"):localStorage.setItem("needme",JSON.stringify({...F,sel:[...F.sel],err:{}}))}catch(e){}};
try{const o=JSON.parse(localStorage.getItem("needme"));if(o)Object.assign(F,o,{sel:new Set(o.sel.filter(svc)),done:false,err:{}})}catch(e){}
function head(){const stp=i=>{const reach=[...Array(i-1).keys()].every(j=>complete(j+1)),done=reach&&i<=F.max&&complete(i);return`<button type="button" class="st${done?" done":""}${i===F.step?" cur":""}"${i!==F.step&&reach&&i<=F.max?` data-go="${i}"`:" tabindex=-1"}><span class="c">${done?CK:i}</span><span class="l">${STEPS[i-1]}</span></button>`};
 return`<div class="fh"><b class="logo" style="display:flex;align-items:center;gap:8px"><img src="/assets/images/logo.webp" alt="" width="28" height="28">NEED ME?</b><button class="x" data-close="1" aria-label="Close">×</button></div>`+(F.done?"":`<div class="trk2">${[1,2,3,4,5].map(stp).join("")}</div>${trail()}`)}
function foot(){const ok=complete(F.step),left=Object.keys(check(F.step)).length;
 return`<button class="btn" data-back="1"${F.step===1?" disabled":""}>Back</button><div class="fr"><span class="stat${ok?" ok":""}">${ok?CK+" Step complete":left+" required "+(left===1?"answer":"answers")+" left"}</span><button class="btn ${ok?"red ready":"ghost"}" data-next="1">${F.step===5?"SUBMIT PROJECT REQUEST":ok?"Next: "+STEPS[F.step]:"Next"}</button></div>`}
function refresh(){save();const ok=complete(F.step),mf=$("#mf");$("#mh").innerHTML=head();mf.innerHTML=foot();if(ok&&!F.ok){mf.classList.add("flash");setTimeout(()=>mf.classList.remove("flash"),900)}F.ok=ok}
function draw(anim=true){F.max=Math.max(F.max,F.step);save();F.ok=complete(F.step);$("#fb").innerHTML=`<div class="stepbody"${anim?"":' style="animation:none"'}>${F.done?sDone():[0,s1,s2,s3,s4,s5][F.step]()}</div>`;$("#mh").innerHTML=head();$("#mf").innerHTML=foot();$("#mf").hidden=F.done}
function go(n){F.err={};F.step=n;draw();$("#fb").scrollTo(0,0)}
function clearErr(n){delete F.err[n];const f=$(`[data-f="${n}"]`);if(f){f.classList.remove("bad");const er=$(".er",f);er&&(er.textContent="")}}
const fl=$("#flow");
function openFlow(){F.done=false;F.err={};draw();fl.hidden=false;document.body.style.overflow="hidden";lenis&&lenis.stop();$(".modal").focus()}
function closeFlow(){fl.hidden=true;document.body.style.overflow="";lenis&&lenis.start()}
$$("[data-need]").forEach(b=>b.addEventListener("click",openFlow));
addEventListener("keydown",e=>{if(e.key==="Escape"&&!fl.hidden)closeFlow()});
fl.addEventListener("input",e=>{const n=e.target.name;if(!n)return;F.d[n]=e.target.value;if(F.err[n]&&!check(F.step)[n])clearErr(n);refresh()});
fl.addEventListener("click",e=>{
 if(e.target===fl)return closeFlow();
 const t=e.target.closest("[data-svc],[data-opt],[data-tier],[data-custom],[data-go],[data-back],[data-next],[data-close],[data-copy],[data-wa]");if(!t)return;const D=t.dataset;
 const mark=(b,on)=>{b.classList.toggle("on",on);b.setAttribute("aria-checked",on)};
 if(D.svc){const on=!F.sel.has(D.svc);on?F.sel.add(D.svc):F.sel.delete(D.svc);mark(t,on);$$(".opt",t.parentNode).forEach(b=>b.classList.toggle("peek",on&&b===t));clearErr("sel");refresh()}
 else if(D.opt){const n=D.opt,v=D.v;if(D.m==="1"){const a=F.d[n]||[],on=!a.includes(v);F.d[n]=on?[...a,v]:a.filter(x=>x!==v);mark(t,on)}else{F.d[n]=v;$$("[data-opt]",t.parentNode).forEach(b=>mark(b,b===t))}clearErr(n);
  const [id,k]=n.split(".");if(k==="kind"||k==="state"){if(k==="kind"){const q=qsOf(id).find(q=>q.k==="features");F.d[id+".features"]=feats(id).filter(x=>q.o.includes(x));delete F.tier[id]}const y=$("#fb").scrollTop;draw(false);$("#fb").scrollTop=y}
  else{if(k==="features")delete F.tier[id];refresh()}}
 else if(D.tier){const[i,ti]=D.tier.split(":");F.tier[i]=ti;$$("[data-tier]",t.parentNode).forEach(b=>mark(b,b===t));$("#tot").innerHTML=totHTML();refresh()}
 else if(D.custom){F.custom=!F.custom;mark(t,F.custom)}
 else if(D.go)go(+D.go)
 else if(D.back){F.step>1&&go(F.step-1)}
 else if(D.next){F.err=check(F.step);
  if(Object.keys(F.err).length){draw(false);const b=$("#fb .bad");if(b){b.scrollIntoView({block:"center",behavior:"smooth"});const i=$("input,textarea",b);i&&i.focus({preventScroll:true})}return}
  if(F.step===5){F.done=true;draw();$("#fb").scrollTo(0,0)}else go(F.step+1)}
 else if(D.wa){const c=CONFIG.contact;open("https://wa.me/"+num(c.whatsapp||c.phone)+"?text="+encodeURIComponent(summary().map(([t,,r])=>t+"\n"+r.filter(x=>x[1]&&x[1].length).map(([k,v])=>k+": "+[].concat(v).join(", ")).join("\n")).join("\n\n")),"_blank","noopener")}
 else if(D.close)closeFlow()
 else if(D.copy){const txt=summary().map(([t,,r])=>t+"\n"+r.filter(x=>x[1]&&x[1].length).map(([k,v])=>"  "+k+": "+(Array.isArray(v)?v.join(", "):v)).join("\n")).join("\n\n");
  (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>t.textContent="Copied",()=>t.textContent="Copy not available")}
});
/* dark photo: full color is revealed only under the cursor or finger */
{const w=$(".flt"),b=$("#me"),R=()=>Math.round(b.offsetWidth*(innerWidth<720?.26:.3))+"px";
 const set=e=>{const r=b.getBoundingClientRect();w.style.setProperty("--mx",e.clientX-r.left+"px");w.style.setProperty("--my",e.clientY-r.top+"px");w.style.setProperty("--r",R())};
 w.addEventListener("pointermove",set);w.addEventListener("pointerdown",set);
 ["pointerleave","pointercancel","pointerup"].forEach(t=>w.addEventListener(t,e=>{if(t!=="pointerup"||e.pointerType==="touch")w.style.setProperty("--r","0px")}));
 /* press and hold the photo: the whole portrait shows in its original colors */
 w.addEventListener("pointerdown",()=>w.style.setProperty("--r","1800px"));
 w.addEventListener("pointerup",e=>{if(e.pointerType!=="touch")w.style.setProperty("--r",R())});
 w.addEventListener("contextmenu",e=>e.preventDefault());
 w.addEventListener("dragstart",e=>e.preventDefault())}

return { CONFIG, $, $$, esc, reduce, lenis, LOGO, num, fmt, openFlow };
}
