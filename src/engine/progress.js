export default function initProgress() {
(()=>{const p=document.querySelector(".sprog"),f=()=>{const m=document.documentElement.scrollHeight-innerHeight;p.style.setProperty("--p",m>0?Math.min(1,Math.max(0,scrollY/m)):0);p.classList.toggle("on",scrollY>20)};addEventListener("scroll",f,{passive:true});addEventListener("resize",f);f()})()
}
