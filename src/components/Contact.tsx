export default function Contact() {
  return (
    <>
      <section id="need" className="sec tw:mx-auto! tw:my-[8vh]! tw:w-[90%]! tw:max-w-none tw:rounded-[40px] tw:max-[821px]:rounded-[28px] tw:bg-(--red) tw:px-[5%]! tw:py-[9vh]! tw:text-center tw:text-[#0a0a0b]"><h2 className="big rv">NEED ME?</h2><p className="rv tw:mx-auto tw:mb-8 tw:text-[20px] tw:text-[#2a0509]">Have an idea? Let's turn it into something real.</p><button className="btn red lg tw:border-[#0a0a0b]! tw:bg-[#0a0a0b]! tw:text-white! tw:hover:bg-[#1c1c20]!" data-need>Start your project</button></section>
<section id="contact" className="sec"><h2>Send me a message</h2><form id="cform" className="cform"><label><input name="name" required maxLength={60} placeholder=" " /><span>Name</span></label><label><input name="reach" required maxLength={80} placeholder=" " /><span>Email or phone</span></label><label className="wide"><textarea name="msg" rows={4} required maxLength={800} placeholder=" "></textarea><span>Message</span></label><button className="btn red">Send message</button><p role="status"></p></form></section>
    </>
  );
}
