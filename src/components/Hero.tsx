export default function Hero() {
  return (
    <>
      <section id="home" className="hero">
    <div className="hbg" aria-hidden="true"><div className="sky"><b className="orb"></b><b className="cloud c1"></b><b className="cloud c2"></b><b className="cloud c3"></b></div><canvas className="hpart"></canvas><svg className="mtn" viewBox="0 0 1600 320" preserveAspectRatio="none"></svg><div className="waves"></div></div>
    <div className="hcopy">
    <h1 id="ht"><span className="ln"><b>Hi, I'm Emery.</b></span><span className="ln"><b>I am a</b></span></h1>
    <div className="role"><div className="cal" id="cal" aria-hidden="true"><i className="cal__rings"></i><div className="cal__pages"><div className="cal__size"></div><div className="pg under"><span></span></div><div className="pg flip"><span></span><b className="shade"></b></div><em className="cal__n"></em></div></div></div>
    <div className="cta"><button className="btn red" data-need>Need me?<span className="arr"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg></span></button><a className="btn" href="#projects">See my work</a></div>
    </div><div className="pwrap"><div className="scene sb" aria-hidden="true"><canvas></canvas><div className="ics"></div></div><div className="flt"><img id="me" src="assets/images/emery.webp" alt="Portrait of Niyonsaba Emery" width="601" height="720" fetchPriority="high" /><img className="col" src="assets/images/emery.webp" alt="" aria-hidden="true" width="601" height="720" /></div><div className="scene sf" aria-hidden="true"><canvas></canvas><div className="ics"></div></div></div><div className="scroll"><i></i>Scroll</div>
  </section>
    </>
  );
}
