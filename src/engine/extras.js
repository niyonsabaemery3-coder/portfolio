export default function initExtras(ctx) {
const { CONFIG, $, $$, esc, reduce, lenis, LOGO, num, fmt, openFlow } = ctx;
/* ===== extras: flip-calendar role card + pull-cord theme switch ===== */
(()=>{
"use strict";
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const root=document.documentElement;

/* ---------- 1. flip calendar: edit WORDS to change what it says ---------- */
const WORDS=["Web Developer","Web App Builder","Mobile App Developer","UI/UX Designer","Backend Developer","School Systems Builder"];
{
 const cal=document.getElementById("cal");
 if(cal){
  const pad=n=>String(n).padStart(2,"0"),tot=pad(WORDS.length);
  cal.querySelector(".cal__rings").innerHTML="<i></i>".repeat(12);
  cal.querySelector(".cal__size").innerHTML=WORDS.map(w=>`<span>${w}</span>`).join("");
  const under=cal.querySelector(".under span"),flip=cal.querySelector(".flip span"),pg=cal.querySelector(".flip"),shade=cal.querySelector(".shade"),num=cal.querySelector(".cal__n");
  let i=0;
  const show=()=>{flip.textContent=WORDS[i];under.textContent=WORDS[(i+1)%WORDS.length];num.textContent=pad(i+1)+" / "+tot};
  show();
  const next=()=>{
   const n=(i+1)%WORDS.length;under.textContent=WORDS[n];
   if(reduce){i=n;show();return}
   const o={duration:760,easing:"cubic-bezier(.55,0,.75,.4)",fill:"forwards"};
   const a=pg.animate([{transform:"rotateX(0deg)"},{transform:"rotateX(-105deg)"}],o),b=shade.animate([{opacity:0},{opacity:.4}],o);
   a.onfinish=()=>{i=n;show();a.cancel();b.cancel()}};
  let seen=true;new IntersectionObserver(([e])=>seen=e.isIntersecting).observe(cal);
  setInterval(()=>{if(seen&&!document.hidden)next()},reduce?4000:2800);
 }
}

/* ---------- 2. pull cord: drag the knob down (or tap / press Enter) to switch dark <-> light ---------- */
{
 const box=document.getElementById("cord"),hit=document.getElementById("cordHit");
 if(!box||!hit)return;
 const cv=box.querySelector("canvas"),x=cv.getContext("2d");
 const dark=()=>root.dataset.theme!=="light";
 hit.setAttribute("aria-checked",String(dark()));
 function setTheme(light){
  root.classList.add("tswap");clearTimeout(setTheme.t);setTheme.t=setTimeout(()=>root.classList.remove("tswap"),700);
  light?root.dataset.theme="light":delete root.dataset.theme;
  hit.setAttribute("aria-checked",String(!light));
  try{localStorage.setItem("theme",light?"light":"dark")}catch(e){}}
 const N=14;let W=0,H=0,L=0,seg=0,dp=1,ax=0,P=[],stretch=0,drag=false,run=false,pull=0,moved=0,restY=0;
 function build(){
  W=box.clientWidth;H=box.clientHeight;dp=Math.min(Math.min(devicePixelRatio||1,1.25),2);
  cv.width=Math.round(W*dp);cv.height=Math.round((H+90)*dp);
  L=H-34;seg=L/N;ax=W/2;restY=L;
  P=Array.from({length:N+1},(_,i)=>({x:ax,y:i*seg,px:ax,py:i*seg}));
  render();hit.style.transform=`translate(${ax-22}px,${L-8}px)`}
 const tip=()=>P[N];
 function step(){
  const g=.42,damp=.985,s=seg*(1+stretch);
  for(let i=1;i<=N;i++){const p=P[i],vx=(p.x-p.px)*damp,vy=(p.y-p.py)*damp;p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+g}
  for(let k=0;k<12;k++){
   P[0].x=ax;P[0].y=-2;
   for(let i=0;i<N;i++){
    const a=P[i],b=P[i+1],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1e-4,f=(d-s)/d;
    if(i===0){b.x-=dx*f;b.y-=dy*f}else{a.x+=dx*f*.5;a.y+=dy*f*.5;b.x-=dx*f*.5;b.y-=dy*f*.5}}
   if(drag){const t=tip();t.x=dragX;t.y=dragY}}
  if(!drag)stretch*=.8;
 }
 function knob(){
  const t=tip(),p=P[N-1],ang=Math.atan2(t.y-p.y,t.x-p.x);
  x.save();x.translate(t.x,t.y);x.rotate(ang-Math.PI/2);x.scale(1.35,1.35);
  x.fillStyle="#b9b9bd";x.fillRect(-1.6,-7,3.2,8);
  const gr=x.createLinearGradient(-10,0,10,0);gr.addColorStop(0,"#9a6a3f");gr.addColorStop(.45,"#5e3519");gr.addColorStop(1,"#2e1808");
  x.shadowColor="rgba(0,0,0,.45)";x.shadowBlur=8;x.shadowOffsetX=3;x.shadowOffsetY=5;
  x.fillStyle=gr;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(5,5,12,13,10,20);x.bezierCurveTo(8,28,-8,28,-10,20);x.bezierCurveTo(-12,13,-5,5,0,0);x.fill();
  x.shadowColor="transparent";
  x.fillStyle="rgba(255,225,190,.35)";x.beginPath();x.ellipse(-4,17,2.2,5,.15,0,7);x.fill();
  x.restore()}
 function render(){
  x.setTransform(dp,0,0,dp,0,0);x.clearRect(0,0,W,H+90);
  const path=()=>{x.beginPath();x.moveTo(P[0].x,P[0].y);for(let i=1;i<N;i++){const m={x:(P[i].x+P[i+1].x)/2,y:(P[i].y+P[i+1].y)/2};x.quadraticCurveTo(P[i].x,P[i].y,m.x,m.y)}x.lineTo(P[N].x,P[N].y)};
  x.lineCap="round";x.lineJoin="round";
  path();x.strokeStyle="rgba(0,0,0,.28)";x.lineWidth=4.6;x.save();x.translate(2,3);x.stroke();x.restore();
  path();x.setLineDash([]);x.strokeStyle="#d9caa9";x.lineWidth=4.6;x.stroke();
  path();x.strokeStyle="#9c8760";x.lineWidth=4.6;x.setLineDash([2,3.4]);x.stroke();x.setLineDash([]);
  knob();
  hit.style.transform=`translate(${P[N].x-22}px,${P[N].y-8}px)`}
 function loop(){
  step();render();
  let e=0;for(const p of P)e=Math.max(e,Math.abs(p.x-p.px)+Math.abs(p.y-p.py));
  if(drag||e>.05||stretch>.002)requestAnimationFrame(loop);else run=false}
 const go=()=>{if(!run){run=true;requestAnimationFrame(loop)}};
 let dragX=0,dragY=0;
 const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 hit.addEventListener("pointerdown",e=>{e.preventDefault();hit.setPointerCapture(e.pointerId);drag=true;moved=0;[dragX,dragY]=pos(e);go()});
 hit.addEventListener("pointermove",e=>{
  if(!drag)return;let[px,py]=pos(e);
  const dx=px-ax,dy=Math.max(py,restY*.6);
  px=ax+Math.max(-40,Math.min(40,dx));
  pull=Math.max(0,Math.min(70,dy-restY));
  stretch=pull/L;dragX=px;dragY=restY+pull+(dy>restY?0:dy-restY);moved=Math.max(moved,Math.hypot(px-ax,dy-restY));go()});
 const end=e=>{
  if(!drag)return;drag=false;
  const toggle=pull>=26||moved<6;pull=0;
  if(toggle)setTheme(dark());
  go()};
 hit.addEventListener("pointerup",end);hit.addEventListener("pointercancel",()=>{drag=false;go()});
 hit.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();stretch=.12;setTheme(dark());go()}});
 addEventListener("resize",()=>{build()});
 build();
 if(!reduce){setTimeout(()=>{tip().x+=14;go()},900)}
}
})();

}
