export default function Header() {
  return (
    <>
      <header className="nav">
  <a href="#home" className="logo tw:flex tw:items-center tw:gap-2" aria-label="Niyonsaba Emery, home"><img src="/assets/images/logo.webp" alt="" width={34} height={34} />NIYONSABA</a>
  <nav><a href="#about">About</a><a href="#projects">Projects</a><a href="#stack">Stack</a><a href="#journey">Journey</a><a href="#contact">Contact</a></nav>
  <button className="btn red sm" data-need>Need me?</button>
</header>
<nav className="tabbar" aria-label="Sections"><a href="#about">About</a><a href="#projects">Projects</a><a href="#stack">Stack</a><a href="#journey">Journey</a><a href="#contact">Contact</a></nav>
<div className="sprog" aria-hidden="true"><i></i></div>
    </>
  );
}
