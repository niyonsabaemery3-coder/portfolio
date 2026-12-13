const zoom = "tw:min-[1920px]:[zoom:1.2] tw:min-[2560px]:[zoom:1.5]";

export default function Footer() {
  return (
    <footer className={`tw:relative tw:z-[1] tw:flex tw:w-full tw:flex-wrap tw:items-center tw:justify-between tw:gap-x-10 tw:gap-y-4 tw:rounded-t-[32px] tw:border tw:border-b-0 tw:border-(--ln) tw:bg-(--bg2) tw:px-[5%] tw:py-9 tw:text-[14px] tw:text-(--mu) tw:[[data-theme=light]_&]:shadow-[0_-10px_30px_-18px_rgba(40,30,20,.2)] ${zoom}`}>
      <div><img src="/assets/images/logo.webp" alt="" width={32} height={32} className="tw:mr-2 tw:inline-block tw:align-middle" /> Niyonsaba Emery, Software Developer</div>
      <nav className="tw:flex tw:gap-5"><a href="#home">Top</a><a href="#projects">Projects</a><a href="#need">Need me?</a></nav>
      <small id="yr"></small>
    </footer>
  );
}
