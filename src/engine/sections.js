export default function initSections(ctx) {
const { CONFIG, $, $$, esc, reduce, lenis, LOGO, num, fmt, openFlow } = ctx;
(()=>{"use strict";
const C=CONFIG,el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
/* about + small find-me links */
$("#aboutT").textContent=C.aboutMe;
const wa=C.contact.whatsapp||C.contact.phone,ph=C.contact.phone;
$("#socC").innerHTML=[{n:"WhatsApp",h:wa||"WhatsApp",u:wa&&"https://wa.me/"+num(wa)},{n:"Phone",h:ph||"Phone",u:ph&&"tel:+"+num(ph)},...C.socials.filter(s=>s.u)].map((s,i)=>`<${s.u?`a href="${esc(s.u)}" target="_blank" rel="noopener"`:'span title="Number not added yet"'} style="--i:${i}">${LOGO[s.n]||""}${esc(s.h)}</${s.u?"a":"span"}>`).join("");
/* stats */
const demo=C.certificates.some(c=>c.demo);
$("#stats").innerHTML=[[C.yearsExperience,"Years of experience","#e5192b"],[C.certificates.length,demo?"Certificates (demo)":"Certificates","#e5192b"],[C.projects.length,"Projects I worked on","#e5192b"]].map(([n,l,c],i)=>`<div class="stat3" style="--c:${c}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${["M4 6h16v14H4zM4 10h16M8 3v5M16 3v5","M12 3a6 6 0 1 0 0 12a6 6 0 1 0 0-12M9 14l-2 7 5-3 5 3-2-7","M3 7h18v13H3zM8 7V4h8v3M3 12h18"][i]}"/></svg><b data-n="${+n}">${+n}</b><span>${l}</span></div>`).join("");
/* certificates: horizontal auto scroll, swipeable */
const set=d=>C.certificates.map((c,i)=>`<button type="button" class="cert" data-i="${i}" style="--i:${i}"${d?' tabindex="-1" aria-hidden="true"':""}><img loading="lazy" decoding="async" src="${esc(c.img)}" alt=""><span>${esc(c.desc)}</span></button>`).join("");
const box=$("#certC"),big=$("#certBig");box.innerHTML=C.certificates.length?`<div class="certrun">${set(0)}${set(0).length?set(1)+set(1):""}</div>`:"";
box.onclick=e=>{const b=e.target.closest(".cert");if(!b)return;const c=C.certificates[b.dataset.i];$("img",big).src=c.img;$("img",big).alt=$("p",big).textContent=c.desc;big.showModal()};
$("button",big).onclick=()=>big.close();
{let pos=0,hold=false,t;const on=(l,f)=>l.forEach(e=>box.addEventListener(e,f));
 on(["pointerenter","pointerdown","focusin"],()=>{clearTimeout(t);hold=true});on(["pointerleave","focusout"],()=>hold=false);on(["pointerup","pointercancel"],()=>t=setTimeout(()=>hold=false,2500));
 const tick=()=>{const run=box.firstElementChild,w=run?run.scrollWidth/3:0;if(!hold&&!big.open&&w){pos=(pos+.6)%w;box.scrollLeft=pos}else if(w)pos=box.scrollLeft%w;requestAnimationFrame(tick)};if(!reduce)tick()}
/* one-time reveal + count up */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add("in");
 const b=$("[data-n]",e.target);if(b&&!reduce){const n=+b.dataset.n,t0=performance.now();const f=t=>{const p=Math.min(1,(t-t0)/900);b.textContent=Math.round(n*p);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}}),{threshold:.2});
$$(".stat3").forEach(x=>io.observe(x));
/* contact form */
const cf=$("#cform");cf.onsubmit=e=>{e.preventDefault();const d=new FormData(cf),t=`Name: ${d.get("name")}\nContact: ${d.get("reach")}\n\n${d.get("msg")}`,out=$("p",cf);
 const api=process.env.NEXT_PUBLIC_CONTACT_API;
 if(api){out.textContent="Sending...";fetch(api,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:t})}).then(r=>{if(!r.ok)throw 0;cf.reset();out.textContent="Sent. Thank you."},()=>{throw 0}).catch(()=>out.textContent="Not sent. Please use WhatsApp or email.");return}
 if(wa){open("https://wa.me/"+num(wa)+"?text="+encodeURIComponent(t),"_blank","noopener");out.textContent="WhatsApp opened. Press send there to finish."}
 else(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>out.textContent="Not sent: no number is set up yet. Your message was copied.",()=>out.textContent="Not sent: no number is set up yet.")};
})();

}
