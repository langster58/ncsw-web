// NCSW homepage — Section 02 body: "How it works" packages intro.
// Replaces the old "We do one thing" philosophy block. Ported to the homepage
// type/color tokens (Creato / Inter / IBM Plex Mono); the planner is NOT linked
// from here — it lives in its own tab.
const HOW_CHAIN = [
  ["01", "Source", "Your Samsung phone"],
  ["02", "Signal", "Target curve matched"],
  ["03", "Front stage", "Hi-fi drivers, fitted"],
  ["04", "Amplification", "Clean, efficient power"],
  ["05", "Subwoofer", "Ranked by physics"],
  ["06", "Enclosure", "Built cabin-specific"],
];

// Research categories — horizontal scroller cards. Each opens a full-page modal.
// [id, title, [paragraphs], charts[], iconPaths(JSX)]
const ICON = {
  src: <g><rect x="11" y="3" width="10" height="26" rx="2.4"/><line x1="14.5" y1="25.5" x2="17.5" y2="25.5"/></g>,
  dsp: <path d="M5 19h4c1.5 0 2-9 4.5-9S17 19 18.5 19H27"/>,
  cset: <g><rect x="10" y="4" width="12" height="24" rx="2"/><circle cx="16" cy="19" r="4.5"/><circle cx="16" cy="9" r="1.4" fill="currentColor" stroke="none"/></g>,
  subs: <g><circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="4.5"/><circle cx="16" cy="16" r="1.3" fill="currentColor" stroke="none"/></g>,
  fs: <g><path d="M5 12h5l7-5v18l-7-5H5z"/><path d="M21 12a6 6 0 0 1 0 8"/><path d="M24.5 9a11 11 0 0 1 0 14"/></g>,
  mca: <g><path d="M11 8l11 8-11 8z"/><path d="M24 11v10"/></g>,
  mono: <path d="M12 8l11 8-11 8z"/>,
  enc: <g><path d="M16 4l10 5.5v11L16 26 6 20.5v-11z"/><path d="M6 9.5l10 5.5 10-5.5M16 15v11"/></g>,
};
const RESEARCH_CATS = [
  ["src-handsfree", "Hands-free & Integrations",
   ["Passing calls, steering-wheel controls, and factory chimes through a phone source over USB — what integrates cleanly, and what doesn't."],
   [], "src"],
  ["src-bitperfect", "Bit-perfect streaming",
   ["Getting an untouched, bit-for-bit digital signal out of the phone before the processor ever sees it."],
   [], "src"],
  ["src-headunit", "Head-unit replacement",
   ["When the factory head unit has to come out, when it can stay, and what changes either way."],
   [], "src"],
  ["src-s54", "Samsung S54 review",
   ["Why a specific renewed Samsung is the most cost-effective bit-perfect source we build a system around."],
   [], "src"],
  ["dsp", "Signal Processors",
    ["Every package is tuned by a digital signal processor that measures your cabin and corrects it to a target curve. The DSP is what turns good hardware into a system that sounds right in your specific car.",
     "This page explains what the processor does at each tier, what added spend actually buys in tuning resolution and control, and why the measurement step decides more than any single piece of gear."],
    [], "dsp"],
  ["cset", "Component Sets",
    ["The front stage is the set of speakers in your doors, and it is the part of the system you spend the most time hearing. We score every set we can pull complete data on by how much controlled, low-reaching output it makes in a real door, then plot that against price.",
     "Because we tune actively, the choice is not how a set sounds in a showroom. It is which drivers give the processor the best starting point. The page shows that as an interactive value-frontier chart."],
    [["charts/chart-value-cs.html", "Component Sets — performance vs. price"]], "cset"],
  ["subs", "Subwoofers",
    ["The subwoofer sets both the character and the price tier of a system, so it is the one component we rank across the entire market. Every driver we carry is scored on real output per dollar and plotted on a single chart.",
     "It covers all three install classes, sealed, ported, and infinite-baffle, each judged on the model that predicts its output in a cabin rather than a generic spec. Use it to see where the value frontier bends for your budget."],
    [["charts/chart-value-boxed.html", "Subwoofers — performance vs. price"],
     ["charts/chart-value-ib.html", "Infinite Baffle Subs — performance vs. price"]], "subs"],
  ["front-subs", "Front Subs",
    ["A front sub is a dedicated midbass driver that lets a three-way front stage keep pace with the subwoofer, filling the range between the door speakers and the low bass.",
     "This page covers which drivers carry that range cleanly in a door or kick panel, scored the same way as the rest of the front stage."],
    [], "fs"],
  ["multi-amp", "Multi Channel Amplifiers",
    ["The channel amplifier feeds the front stage. Its job is clean, efficient power matched to the tier the subwoofer sets, with enough headroom that the drivers never run out before the music does.",
     "This page ranks channel amps on price per clean watt, so you can see what real, usable power costs at each tier."],
    [], "mca"],
  ["mono-amp", "Mono Amplifiers",
    ["The mono amplifier drives the subwoofer. It is specified to the sub and the tier, never oversold, so the bass stays controlled at the output level the system is built for.",
     "This page matches mono amplifiers to each subwoofer tier and shows what you are paying for in clean, sustained power."],
    [], "mono"],
  ["sub-enclosures", "Sub Enclosures",
    ["The enclosure is computed, not guessed. Volume and alignment are solved for the specific driver and the specific cabin, then fabricated to fit the vehicle.",
     "This page shows how enclosure type and tuning change a subwoofer's response, and how we choose the box that resolves to the right curve in your car."],
    [], "enc"],
];

function fitChartFrame(f) {
  try {
    const d = f.contentDocument;
    const setH = () => {
      const b = d.body;
      const h = Math.ceil(b ? b.scrollHeight : 0) + 2;
      if (h > 80) f.style.height = h + "px";
    };
    setH();
    if (window.ResizeObserver) { new ResizeObserver(setH).observe(d.body); }
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(setH);
    setTimeout(setH, 250); setTimeout(setH, 800);
  } catch (e) { /* not ready */ }
}

function ResearchModal({ cat, onClose }) {
  // full-page scrolling modal, portaled to <body>; locks the page while open
  React.useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.documentElement.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, []);
  const charts = cat[3];
  return ReactDOM.createPortal(
    <div className="rm-overlay" role="dialog" aria-modal="true" aria-label={cat[1]}>
      <div className="rm-head">
        <div className="rm-head-in">
          <span className="rm-eyebrow">Research</span>
          <h3 className="rm-title">{cat[1]}</h3>
        </div>
        <button className="rm-close" onClick={onClose} aria-label="Close">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>
        </button>
      </div>
      <div className="rm-body">
        <div className="rm-body-in">
          {cat[2].map((p, i) => <p key={i} className="rm-lead">{p}</p>)}
          {charts.length ? charts.map(([src, title]) => (
            <iframe key={src} className="rm-frame" src={src + (src.includes("?") ? "" : "?cv=7")} title={title}
              scrolling="no" onLoad={(e) => fitChartFrame(e.target)}></iframe>
          )) : (
            <div className="rm-soon"><p className="rm-soon-msg">Chart in progress.</p></div>
          )}
        </div>
      </div>
    </div>, document.body);
}

// Cards that have a full editorial page (open as a bottom-sheet modal-page with
// its own URL). Others still open the lightweight in-page modal for now.
const RESEARCH_PAGES = {
  "cset": "Methodology - Component Sets.html",
};
function openResearch(c, setOpen) {
  const href = RESEARCH_PAGES[c[0]];
  if (href) {
    // remember where we were so Back lands at the same scroll position
    try { sessionStorage.setItem("ncsw_return_scroll", String(window.scrollY || window.pageYOffset || 0)); } catch (e) {}
    window.location.href = href;
    return;
  }
  setOpen(c);
}

// Maps each methodology-chain stage (0..5) to the research cards that act as its
// tab body. Source (0) has no purchased component, so it shows an empty-state note.
const STAGE_CARDS = [
  ["src-handsfree", "src-bitperfect", "src-headunit", "src-s54"], // 01 Source
  ["dsp"],                     // 02 Signal
  ["cset", "front-subs"],      // 03 Front stage
  ["multi-amp", "mono-amp"],   // 04 Amplification
  ["subs"],                    // 05 Subwoofer
  ["sub-enclosures"],          // 06 Enclosure
];

function ResearchGallery({ stage = 1 }) {
  const [open, setOpen] = React.useState(null);
  const ids = STAGE_CARDS[stage] || [];
  const cards = RESEARCH_CATS.filter((c) => ids.includes(c[0]));
  return (
    <div className="rg-wrap">
      <div className="rg-scroller rg-body" key={stage}>
        {cards.length ? cards.map((c) => (
          <button key={c[0]} className="rg-card" onClick={() => openResearch(c, setOpen)}>
            <span className="rg-node">
              <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICON[c[4]]}</svg>
            </span>
            <span className="rg-ctitle">{c[1]}</span>
            <span className="rg-cbody"><span className="rg-p">{c[2][0]}</span></span>
            <span className="rg-cta">Continue reading
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 6 15 12 9 18"/></svg>
            </span>
          </button>
        )) : (
          <div className="rg-empty">The source is your phone — already a bit-perfect digital feed. There's no component to choose here; the chain begins at the signal processor.</div>
        )}
      </div>
      {open && <ResearchModal cat={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

// heading/lead are props so the PLP intro and the "Our Methodology" band can
// carry distinct copy (they previously rendered this component with identical
// text). Defaults are the methodology-band copy; the PLP passes its own
// payoff-led copy from Packages.jsx.
const HOWTO_DEFAULT_HEADING = <React.Fragment>See how innovation has<br />changed everything.</React.Fragment>;
const HOWTO_DEFAULT_LEAD = "Around 2024, a signal processor that could carry a bit-perfect signal over USB and tune a system to a target curve reached $299 for the first time. Measuring the installed system and shaping its frequencies to a target curve decides how it sounds. The only two things the processor cannot change are the mechanical properties of the drivers and the integrity of their installation in the vehicle. So we design to exactly those two things. Each component is chosen against its mechanical limits, what it can actually play, at the level you listen, without distortion, settled by math and physics rather than by price. The installation is then held to the standard the tune depends on. The same method decides every stage: source, signal, front stage, amplification, subwoofer, enclosure, and the treatment that keeps the car quiet.";

function HowItWorksIntro({ withChain = true, stage, setStage, heading = HOWTO_DEFAULT_HEADING, lead = HOWTO_DEFAULT_LEAD }) {
  const paras = Array.isArray(lead) ? lead : [lead];
  return (
    <div className="howto howto-intro">
      <h2>{heading}</h2>
      <div className="howto-cols">
        {paras.map((p, i) => <p className="lead" key={i}>{p}</p>)}
      </div>
      {withChain && <ChainGraphic active={stage} onActive={setStage} />}
    </div>
  );
}

function MobileStageAccordion({ stage, setStage }) {
  const [open, setOpen] = React.useState(null);
  return (
    <div className="stage-acc">
      {HOW_CHAIN.map((h, i) => {
        const ids = STAGE_CARDS[i] || [];
        const cards = RESEARCH_CATS.filter((c) => ids.includes(c[0]));
        const isOpen = stage === i;
        return (
          <div className={"acc-item" + (isOpen ? " open" : "")} key={h[0]}>
            <button className="acc-head" onClick={() => setStage(isOpen ? -1 : i)} aria-expanded={isOpen}>
              <span className="acc-num">{h[0]}</span>
              <span className="acc-label">{h[1]}</span>
              <span className="acc-sub">{h[2]}</span>
              <span className="acc-chev"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 6 15 12 9 18"/></svg></span>
            </button>
            <div className="acc-panel">
              <div className="acc-panel-in">
                {cards.length ? cards.map((c) => (
                  <button key={c[0]} className="rg-card" onClick={() => openResearch(c, setOpen)}>
                    <span className="rg-node">
                      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICON[c[4]]}</svg>
                    </span>
                    <span className="rg-ctitle">{c[1]}</span>
                    <span className="rg-cbody"><span className="rg-p">{c[2][0]}</span></span>
                    <span className="rg-cta">Continue reading
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 6 15 12 9 18"/></svg>
                    </span>
                  </button>
                )) : (
                  <div className="rg-empty">The source is your phone — already a bit-perfect digital feed. There's no component to choose here; the chain begins at the signal processor.</div>
                )}
              </div>
            </div>
          </div>
        );
      })}
      {open && <ResearchModal cat={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function HowItWorksResearch({ stage = 1, setStage }) {
  return (
    <div className="howto howto-research">
      <div className="chartdeck-wrap">
        <ResearchGallery stage={stage} />
        <MobileStageAccordion stage={stage} setStage={setStage} />
      </div>
    </div>
  );
}

// Charts exist only for the driver decisions (component sets + subwoofers).
// The band is an exhibit: argument rail (why the score exists) + the value-frontier
// chart in view, with the parallel-coordinates workbench one tap away in a
// full-page modal. Landing shows the introduction; depth never costs a page load.
// Tabs follow the chain-graphic order: Source, Signal, Front stage (Component
// sets), Amplification, Subwoofer, Enclosure, then the appended Treatment stage.
// Content-less tabs render a placeholder until their rail/chart copy is written.
const METHOD_CATS = [
  { key: "source", label: "Source",
    chart: null, rail: [], caption: null, workbench: null },
  { key: "signal", label: "Signal",
    chart: null, rail: [], caption: null, workbench: null },
  { key: "cs", label: "Component sets",
    chart: { src: "uploads/value-frontier-cs-all.html?cv=5", title: "Component sets — performance vs. price" },
    rail: [
      ["The front stage has one job.",
       "Carry everything above the bass (voices, instruments, the image on the dash) at the level you listen, with control to spare. Because we tune actively, showroom sound is irrelevant: the processor sets the response. What it can't fix is a driver losing control in the door it actually lives in. So our score asks how much clean, low-reaching output a set gives the processor to start from."],
      ["Clearing the bar is clearing the bar.",
       "A set that gives the processor a clean start doesn't sound like its price. It sounds like the tune. More money buys real margin: lower reach, more output before strain, less correction spent fixing the driver instead of the cabin. A bigger version of the same right answer."],
    ],
    caption: "Every set we could pull complete published data on, scored on controlled low-reaching output in a real door and plotted against price. Same rules as the subwoofers: claims marked as claims, and no winner crowned.",
    workbench: ["cs-wb", "Compare component sets yourself",
      ["The scatter chart answers our question: controlled low-reaching output per dollar. If you would weigh things differently, this is the tool for that. Each vertical axis is one specification and each line is one set. Drag along an axis to filter the field, stack a few candidates, and make your own judgment about what matters."],
      [["uploads/parcoords-component-sets.html?cv=8", "Parallel coordinates — component sets"]], "cset"],
  },
  { key: "amplification", label: "Amplification",
    chart: null, rail: [], caption: null, workbench: null },
  { key: "sub", label: "Subwoofers",
    chart: null,
    rail: [
      ["A subwoofer has one job.",
       "Cover the bottom of the music, at the level you listen, with room to spare. Every quality people argue about (tight, fast, musical, boomy) is response shape, and the processor sets the shape on purpose. What no processor can do is move more air. A driver fails in exactly two ways: it hits the end of its stroke, or its voice coil overheats. So our score asks one question: in your vehicle, in its enclosure, playing the deepest content you'll ever feed it at the level you actually listen, how far is this driver from either wall?"],
      ["Clearing the bar is clearing the bar.",
       "A driver playing inside its limits doesn't sound like its price. It sounds like the tune. If a $330 driver clears the bar in your car, it isn't the budget option. It's the answer. Spending $1,500 buys something real: more cone, more stroke, more margin. That's deeper reach, played louder, with the same ease. A bigger version of the same right answer, not a different kind of experience. We show you what the extra money buys in decibels, and you decide if you want it."],
    ],
    caption: null,   // the embed renders its own live caption; the counts track the filters
    workbench: ["sub-wb", "Compare subwoofers yourself",
      ["The scatter chart answers our question: clean output per dollar against one target. If you would weigh things differently, this is the tool for that. Each vertical axis is one specification and each line is one driver. Drag along an axis to filter the field, stack a few candidates, and make your own judgment about what matters."],
      [["uploads/parcoords-boxed.html?cv=8", "Parallel coordinates — sealed & ported subwoofers"]], "subs"],
  },
  { key: "enclosure", label: "Enclosure",
    chart: null, rail: [], caption: null, workbench: null },
  { key: "treatment", label: "Treatment",
    chart: null, rail: [], caption: null, workbench: null },
];

const METHOD_CLOSER = [
  "We are an installation shop. The brand is the work: systems designed and installed to a standard. Holding that standard requires evaluating the equipment, all of it, and pairing it deliberately, because the processor can only deliver the right outcome when the hardware it is given was chosen for the job. Skipping that work means one of two things, and both are a failure of care: insufficient care for the outcome, or insufficient care for what the outcome costs the customer.",
  "Price enters our process at exactly one point: identifying the least expensive driver that clears the requirement with the margin the customer wants. The labor is the same whichever driver goes in the enclosure, so we have no incentive to recommend the more expensive option, and no reason to hesitate when the $330 driver is the correct answer.",
  "There is also work we decline. We will not install a $5,000 system in a vehicle where a $2,000 system of our design would produce a better result. A customer who wants something we would build differently is welcome to it; we will present the analysis and build what they choose. What we will not do is present a poor allocation as our recommendation.",
];

// Greeking — placeholder copy for the subwoofer exhibit and the stage doors.
// Real copy lands after approval; this commit ships the structure only.
const SUBS_BODY = "Every subwoofer package is designed to a clean maximum volume. We model the driver, enclosure, amplifier, electrical demand, and DSP limit as one system, then tune the installed package so its full usable volume stays inside the driver's clean mechanical and thermal range. An entry package is not a lower standard; it has a lower clean ceiling. More expensive packages buy more displacement, stronger motors, more thermal reserve, and lower stress at the same output. The method is identical at every tier: define the target, verify the data, compute the limit, install the package, measure it in the vehicle, and set the system so it is not asked to play past what it can reproduce cleanly.";
// Stage doors below the exhibit (subwoofers omitted — it is the featured exhibit).
// Links are placeholders until the per-stage pages exist; teasers are greeked.
const METHOD_DOORS = [
  ["source", "Source", "signal.webp", "In 2023, a Samsung phone became the first to deliver a full bit-perfect signal from streaming platforms like Apple Music and Tidal. The same phones also supported audio routing for voice calls over USB, and voice search and playback control. Today a Samsung phone with a paid Apple Music account is the safest and highest fidelity solution for source for no additional cost.", "Methodology - Source.html"],
  ["signal", "Signal", "dsp.webp", "In 2024 Zapco introduced a $299 signal processor with a full Windows tuning application, optical input, and aptX HD Bluetooth. Together with bit-perfect streaming and voice call routing over USB, the phone now feeds a modern car's system directly, which lowers the cost of a custom install while raising the quality of playback at every price point."],
  ["cs", "Front stage", "front-stage.jpeg", "Every front stage is built around the mechanical limits of its speakers, so none is asked to play where it strains or distorts. The physics is public. What was never practical was running it across the whole component-set market, so we used artificial intelligence to verify each set's parameters and rank them by clean displacement, Vd = cone area × clean excursion (Sd × Xmax)."],
  ["amplification", "Amplification", "amplifiers.jpeg", "Correctly installed and matched to the system, an amplifier disappears. A modern Class D amp like the Fosi Audio CA30 is small, efficient, and clean, and the processor corrects anything you could otherwise hear, so amplification stops being about sound and becomes a matter of design, the right amplifier for its limits, sized to the driver, and fed enough current to hold its voltage under load."],
  ["enclosure", "Enclosure", "enclosure.webp", "The enclosure is a component, not a container, and we compute it rather than copy it from a chart. We size the box to the driver's own compliance, damping, and resonance, Qtc = Qts·√(1 + Vas/Vb), and to how your car's cabin reinforces the low end, then fabricate it to fit that one driver in that one vehicle."],
  ["treatment", "Treatment", "treatment.webp", "Sound treatment exists to keep any part of the car from being excited into an instrument of its own. We damp resonant metal, decouple the plastic that would rattle, and absorb energy inside doors and cavities. Each material is chosen on its measured spec rather than its brand, and placed only where the panel needs it, so the work is exact and nothing is wasted."],
];
const DOOR_GREEK = "Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod tempor.";
const MethodSubwooferChart = window.SubwooferFrontierChart;

function MethodologyHub() {
  return (
    <div className="mc fade">
      <FeatureGrid className="mc-grid">
        <a className="mc-door mc-door--tall" href="methodology-subwoofers.html">
          <div className="mc-door-media">
            <div className="mc-door-bg" style={{ backgroundImage: "url(media/methodology/subwoofers.webp)" }}></div>
            <span className="mc-door-label">Subwoofers</span>
          </div>
          <div className="mc-door-body">
            <p className="mc-door-greek">{SUBS_BODY}</p>
            <span className="door">Continue reading <IconArrow s={15} /></span>
          </div>
        </a>
        <figure className="mc-exhibit">
          <MethodSubwooferChart />
        </figure>
      </FeatureGrid>

      <CardGrid className="mc-doors">
        {METHOD_DOORS.map(([key, label, img, copy, href]) => {
          const DoorTag = href ? "a" : "div";
          return (
          <DoorTag className="mc-door" key={key} {...(href ? { href } : {})}>
            <div className="mc-door-media">
              <div className="mc-door-bg" style={img ? { backgroundImage: "url(media/methodology/" + img + ")" } : undefined}></div>
              <span className="mc-door-label">{label}</span>
            </div>
            <div className="mc-door-body">
              <p className="mc-door-greek">{copy || DOOR_GREEK}</p>
              <span className="door">Continue reading <IconArrow s={15} /></span>
            </div>
          </DoorTag>
          );
        })}
      </CardGrid>
    </div>
  );
}

Object.assign(window, { HowItWorksIntro, HowItWorksResearch, MethodologyHub });
