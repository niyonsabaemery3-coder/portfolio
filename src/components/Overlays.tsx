export default function Overlays() {
  return (
    <>
      <div className="cord" id="cord"><canvas className="cord__cv" aria-hidden="true"></canvas><button className="cord__hit" id="cordHit" role="switch" aria-checked="true" aria-label="Dark mode (pull the cord)"></button></div>

<div id="flow" className="flow" hidden><div className="modal" role="dialog" aria-modal="true" aria-label="Project request" tabIndex={-1}><div id="mh"></div><div id="fb"></div><div id="mf"></div></div></div>
    </>
  );
}
