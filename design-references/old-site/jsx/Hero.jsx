// NCSW homepage — Hero (brand statement + four-up install montage)
const MONTAGE = [
  { src: R("vidAudison","media/install-audison.mp4"), poster: R("posAudison","media/poster-audison.jpg"), l: "Audison Thesis · bench", n: "01" },
  { src: R("vidBmw","media/install-bmw.mp4"), poster: R("posBmw","media/poster-bmw.jpg"),     l: "Door build · damping",  n: "02" },
  { src: R("vidAlfa","media/install-alfa.mp4"), poster: R("posAlfa","media/poster-alfa.jpg"),    l: "Component front stage", n: "03" },
  { src: R("vidKia","media/install-kia.mp4"), poster: R("posKia","media/poster-kia.jpg"),     l: "Full-system integration", n: "04" },
];

function Montage() {
  return (
    <div className="montage">
      <div className="container">
        <div className="montage-grid">
          {MONTAGE.map((m) => (
            <div className="montage-cell" key={m.n}>
              <video src={m.src} poster={m.poster} autoPlay muted loop playsInline preload="metadata"></video>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const STATEMENT = (
  <React.Fragment>
    North Coast Soundworks is Cleveland's MECP-certified car audio specialist. We provide
    factory-integrated audio system design, fabrication, and tuning. This work includes hands-free signal
    integration, amplifier and speaker installation, subwoofer enclosure fabrication, and
    measurement-based digital signal processor tuning.
  </React.Fragment>
);

function Hero() {
  return (
    <section className="hero" id="hero" data-screen-label="Hero">
      <div className="container">
        <h1 className="hero-wordmark-h" aria-label="North Coast Soundworks">
          <img className="hero-wordmark" src={R("heroWordmark","assets/NCSW-wordmark-full.svg")} alt="North Coast Soundworks" />
        </h1>

        <div className="hero-statement">
          <p className="hero-lede">{STATEMENT}</p>
          <a className="hero-call" href="tel:+12165550114">Call (216) 555-0114 <IconArrow s={15} /></a>
        </div>
      </div>

      <Montage />

      {/* overlay variant panel (hidden unless data-hero="overlay") */}
      <div className="overlay-panel">
        <div className="inner">
          <p className="ol-lede">{STATEMENT}</p>
        </div>
      </div>
    </section>
  );
}

Object.assign(window, { Hero });
