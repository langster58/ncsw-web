// NCSW homepage — Editorial (3 methodology pieces) + Credentials
function paretoFrontier(points) {
  return points.filter((p) =>
    !points.some((q) => q !== p && q.price <= p.price && q.impact >= p.impact &&
      (q.price < p.price || q.impact > p.impact))
  ).sort((a, b) => a.price - b.price);
}

function MiniFrontier() {
  const drivers = window.NCSW_MINI_DRIVERS;
  const frontier = paretoFrontier(drivers);
  const fids = new Set(frontier.map((p) => p.id));
  const W = 320, H = 168, padL = 26, padR = 10, padT = 12, padB = 22;
  const xMin = 120, xMax = 1380, yMin = 18, yMax = 60;
  const sx = (p) => padL + (p - xMin) / (xMax - xMin) * (W - padL - padR);
  const sy = (v) => H - padB - (v - yMin) / (yMax - yMin) * (H - padT - padB);
  const line = frontier.map((p, i) => (i ? "L" : "M") + sx(p.price).toFixed(1) + " " + sy(p.impact).toFixed(1)).join(" ");
  return (
    <div className="minichart">
      <svg viewBox={`0 0 ${W} ${H}`}>
        {[25, 35, 45, 55].map((t) => (
          <line key={t} x1={padL} y1={sy(t)} x2={W - padR} y2={sy(t)} stroke="#ececec" strokeWidth="1" />
        ))}
        <text x={padL} y={H - 6} fontFamily="var(--font-mono)" fontSize="7.5" letterSpacing="1" fill="#aaa">PRICE →</text>
        <text x={4} y={padT + 6} fontFamily="var(--font-mono)" fontSize="7.5" letterSpacing="1" fill="#aaa">IMPACT</text>
        <path d={line} fill="none" stroke="var(--data)" strokeWidth="1.6" strokeDasharray="5 4" />
        {drivers.filter((p) => !fids.has(p.id)).map((p) => (
          <circle key={p.id} cx={sx(p.price)} cy={sy(p.impact)} r="3" fill="#cfcfcf" />
        ))}
        {frontier.map((p) => (
          <circle key={p.id} cx={sx(p.price)} cy={sy(p.impact)} r="3.6" fill="var(--data)" stroke="#fff" strokeWidth="1" />
        ))}
      </svg>
      <div className="legend">
        <span className="it"><span className="d" style={{ background: "var(--data)" }}></span>On frontier</span>
        <span className="it"><span className="d" style={{ background: "#cfcfcf" }}></span>Dominated</span>
      </div>
    </div>
  );
}

function BlindAmpFig() {
  const rows = [
    ["A", 81], ["B", 84], ["C", 79], ["D", 83, true], ["E", 80], ["F", 82],
  ];
  return (
    <div className="figrows">
      {rows.map(([l, w, hi]) => (
        <div className={"fr" + (hi ? " hi" : "")} key={l}>
          <span className="lab">Amp {l}</span>
          <span className="bar"><i style={{ width: w + "%" }}></i></span>
        </div>
      ))}
    </div>
  );
}

function DspFig() {
  // a stylised correction curve: factory deviation flattened toward target
  const bars = [38, 52, 70, 64, 45, 30, 42, 58, 74, 80, 62, 40, 33, 50, 66, 48];
  const corr = new Set([2, 3, 8, 9, 10]);
  return (
    <div className="dspfig">
      {bars.map((h, i) => (
        <div key={i} className={"bq" + (corr.has(i) ? " corr" : "")} style={{ height: h + "%" }}></div>
      ))}
    </div>
  );
}

const PIECES = [
  {
    no: "01", read: "8 min read", title: "The Sub Value Frontier",
    dek: "Plot every subwoofer's measured output against its installed price and a curve emerges. The bend is where added spend stops buying meaningful bass. We build to the bend.",
    fig: <MiniFrontier />, door: "Read the analysis",
  },
  {
    no: "02", read: "11 min read", title: "The 10 Blind Amp Challenge",
    dek: "Ten amplifiers, level-matched and identified by ear alone. The scores landed inside a few points of each other — and reframed where amplifier money is actually worth spending.",
    fig: <BlindAmpFig />, door: "Read the results",
  },
  {
    no: "03", read: "6 min read", title: "Why Every System Gets a DSP",
    dek: "Premium factory systems ship with a deliberate showroom voicing. Before we add output, we measure the cabin and flatten the curve to a target — every build, no exceptions.",
    fig: <DspFig />, door: "Read the method",
  },
];

function HandsfreeFig() {
  const rows = [["Calls", 88, true], ["Steering controls", 84, true], ["Chimes", 91, true], ["Voice assist", 0, false]];
  return (
    <div className="figrows">
      {rows.map(([l, w, ok]) => (
        <div className={"fr" + (ok ? " hi" : "")} key={l}>
          <span className="lab">{l}</span>
          <span className="bar"><i style={{ width: w + "%" }}></i></span>
        </div>
      ))}
    </div>
  );
}

function BitPerfectFig() {
  const vals = [48, 62, 55, 70, 45, 60, 52, 66, 48, 62, 55, 70, 45, 60, 52, 66];
  return (
    <div className="dspfig">
      {vals.map((h, i) => (
        <div key={i} className="bq corr" style={{ height: h + "%" }}></div>
      ))}
    </div>
  );
}

function HeadUnitFig() {
  const rows = [["Factory stays", 82, true], ["Aftermarket swap", 74, true], ["Chimes kept", 90, true], ["Cost delta", 44, false]];
  return (
    <div className="figrows">
      {rows.map(([l, w, hi]) => (
        <div className={"fr" + (hi ? " hi" : "")} key={l}>
          <span className="lab">{l}</span>
          <span className="bar"><i style={{ width: w + "%" }}></i></span>
        </div>
      ))}
    </div>
  );
}

function SamsungFig() {
  const rows = [["Bit-perfect", 95, true], ["Cost (renewed)", 88, true], ["Hands-free", 91, true], ["Availability", 72, false]];
  return (
    <div className="figrows">
      {rows.map(([l, w, hi]) => (
        <div className={"fr" + (hi ? " hi" : "")} key={l}>
          <span className="lab">{l}</span>
          <span className="bar"><i style={{ width: w + "%" }}></i></span>
        </div>
      ))}
    </div>
  );
}

const SOURCE_PIECES = [
  {
    no: "01", read: "5 min read", title: "Hands-free & Integrations",
    dek: "Passing calls, steering-wheel controls, and factory chimes through a phone source over USB — what integrates cleanly, and what doesn't.",
    fig: <HandsfreeFig />, door: "Read the analysis",
  },
  {
    no: "02", read: "4 min read", title: "Bit-perfect streaming",
    dek: "Getting an untouched, bit-for-bit digital signal out of the phone before the processor ever sees it.",
    fig: <BitPerfectFig />, door: "Read the method",
  },
  {
    no: "03", read: "6 min read", title: "Head-unit replacement",
    dek: "When the factory head unit has to come out, when it can stay, and what changes either way.",
    fig: <HeadUnitFig />, door: "Read the guide",
  },
  {
    no: "04", read: "5 min read", title: "Samsung S54 review",
    dek: "Why a specific renewed Samsung is the most cost-effective bit-perfect source we build a system around.",
    fig: <SamsungFig />, door: "Read the review",
  },
];

function SourceEditorial() {
  return (
    <SectionFrame id="source-editorial" screenLabel="Source Articles" index="07" label="Source" action="All articles">
      <SectionIntro
        heading="Your phone is the source."
        lead="The signal chain starts before the first speaker, at the source. How cleanly the phone hands off audio, how integrations survive the swap, and why one specific device is the best starting point we've tested."
      />
      <CardGrid className="edit-grid">
        {SOURCE_PIECES.map((p) => (
          <article className="piece fade" key={p.no}>
            <div className="kicker"><span className="no">{p.no}</span><span className="read">{p.read}</span></div>
            <h4>{p.title}</h4>
            <p className="dek">{p.dek}</p>
            <div className="figure">{p.fig}</div>
            <a className="door">{p.door} <IconArrow s={15} /></a>
          </article>
        ))}
      </CardGrid>
    </SectionFrame>
  );
}

// Each credential: what the MECP training actually covers, turned into the value
// proposition it carries in a customer's build. Patch photos render inside the
// open panel (real aspect), not as a collage.
const MECP_CERTS = [
  { name: "Expert Installation Technician",
    patch: R("mecpPatch1","uploads/result_0%20(1).png"),
    body: "MECP's installation track runs Skilled, Advanced, Expert, Master. The Expert tier tests advanced wiring and fabrication, OEM interface work, and diagnosing the faults other installs leave behind. In your build it is the difference between equipment that was installed and a system that was engineered into the car: panels back without a rattle, wiring that outlives the vehicle, nothing hiding behind the trim." },
  { name: "Autosound Specialist",
    patch: R("mecpPatch3","uploads/PixelBin-AI-Editor-1776294392593.png"),
    body: "The audio-specific specialist track: signal flow, gain structure, crossovers, speaker loading, cabin acoustics, system tuning. This is the discipline the whole site runs on. The target curves, crossover points, and amplifier sizing in our packages are applications of exactly this training." },
  { name: "Product Technology Specialist",
    patch: R("mecpPatch4","uploads/result_0.png"),
    body: "Covers OEM and aftermarket vehicle technology, system building, and explaining both to the person who has to live with the result. It is, in effect, MECP's consultation credential. This site, packages engineered in advance and explained in plain language before you ever call, is that training put to work." },
  { name: "EV & Hybrid Vehicle Installation Specialist",
    patch: R("mecpPatch2","uploads/PixelBin-AI-Editor-1776294513068.png"),
    body: "High-voltage safety and electrified-vehicle architecture: where the high-voltage cabling runs, what is safe to touch, and how the 12-volt system behaves when there is no alternator and the budget comes from a DC-DC converter. If you drive an EV or hybrid, amplifier loads have to be engineered inside that budget, and the quietest cabin on the road is the best place to hear the result." },
  { name: "Automotive Electronics Fundamentals Specialist",
    body: "The foundation the other credentials build on: circuit theory, vehicle electrical systems, network protocols, test equipment, diagnostics. The practical meaning is simple. Every factory system in your car works exactly as it did before we touched it." },
  { name: "Security & Convenience Specialist",
    body: "Aftermarket keyless entry, security, remote start, and convenience systems, installed while preserving every factory function and anti-theft measure. That body-control fluency is the same competence that keeps steering-wheel controls, chimes, and safety systems alive through an audio integration." },
  { name: "Light Duty Fleet Services Specialist",
    body: "Telemetry, GPS tracking, and service systems for working vehicles, where a failed install costs a business money. Fleet work is available to local businesses, and every personal build inherits the same duty-cycle standard." },
];

const MECP_VERIFY_URL = "https://mecp.com/verification/#member-search/?view_283_page=1&view_283_filters=%5B%7B%22value%22%3A%22Brett%20Combs%22%2C%22field%22%3A%22field_1%22%2C%22operator%22%3A%22contains%22%7D%5D";

function McepBody() {
  const [open, setOpen] = React.useState(0);
  return (
    <div className="mecp-wrap">
      <div className="mecp-head fade">
        <h2>Certified in every discipline.</h2>
        <p className="sub">MECP is the industry's certification body for mobile electronics. The shop holds seven of its credentials, one for every discipline a build passes through. The count is proof of effort; what each training covers is the part that matters when your car is in the bay.</p>
        <div className="mecp-verify">
          <span className="mecp-id">MECP ID · MECP44879967</span>
          <a className="door" href={MECP_VERIFY_URL} target="_blank" rel="noopener noreferrer">Verify online <IconArrow s={13} /></a>
        </div>
      </div>
      <div className="macc fade">
        {MECP_CERTS.map((c, i) => {
          const isOpen = open === i;
          return (
            <div className={"macc-item" + (isOpen ? " open" : "")} key={c.name}>
              <button className="macc-head" onClick={() => setOpen(isOpen ? -1 : i)}
                aria-expanded={isOpen} aria-controls={"macc-p" + i}>
                <span className="macc-no">{String(i + 1).padStart(2, "0")}</span>
                <span className="macc-name">{c.name}</span>
                <span className="macc-chev"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg></span>
              </button>
              <div className="macc-panel" id={"macc-p" + i} role="region" aria-label={c.name}>
                <div className="macc-panel-in">
                  <p className="macc-body">{c.body}</p>
                  {c.patch && <img className="macc-patch" src={c.patch} alt={c.name + " MECP patch"} loading="lazy" />}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function McepSection() {
  return (
    <SectionFrame id="mecp" screenLabel="MECP Certification" index="03" label="Credentials">
      <McepBody />
    </SectionFrame>
  );
}

function Editorial() {
  return (
    <SectionFrame id="editorial" screenLabel="Editorial" index="06" label="Editorial" action="All articles">
      <SectionIntro
        heading="We publish the reasoning."
        lead="Every engineering call we make, from which subwoofer to how much amplifier to why a DSP, comes from measurement, not opinion. These write-ups walk the tests we run, the data behind the rankings, and the trade-offs we'd want explained if it were our own car."
      />
      <CardGrid className="edit-grid">
        {PIECES.map((p) => (
          <article className="piece fade" key={p.no}>
            <div className="kicker"><span className="no">{p.no}</span><span className="read">{p.read}</span></div>
            <h4>{p.title}</h4>
            <p className="dek">{p.dek}</p>
            <div className="figure">{p.fig}</div>
            <a className="door">{p.door} <IconArrow s={15} /></a>
          </article>
        ))}
      </CardGrid>
    </SectionFrame>
  );
}

function Credentials() {
  return (
    <SectionFrame id="location" screenLabel="Location" index="08" label="Location" action="Get directions">
      <div className="cred-grid">
        <div className="cred-left fade">
          <h2>Visit our Cleveland shop.</h2>
          <p className="sub">Every build happens here, by appointment. Stop in to talk through your vehicle and hear a reference system.</p>
          <div className="loc-hours">
            <div className="k">Hours</div>
            <div className="hrs">
              <div className="hr"><span className="d">Mon</span><span className="t">9am – 5pm</span></div>
              <div className="hr"><span className="d">Tue</span><span className="t">9am – 5pm</span></div>
              <div className="hr"><span className="d">Wed</span><span className="t">9am – 5pm</span></div>
              <div className="hr"><span className="d">Thu</span><span className="t">9am – 5pm</span></div>
              <div className="hr"><span className="d">Fri</span><span className="t">9am – 5pm</span></div>
              <div className="hr"><span className="d">Sat</span><span className="t">Closed</span></div>
              <div className="hr"><span className="d">Sun</span><span className="t">Closed</span></div>
            </div>
          </div>
          <div className="cred-loc">
            <div className="li">
              <div className="k"><img src={R("iconLoc","assets/icon-location.svg")} alt="" />Location</div>
              <div className="v">4117 Mayfield Road<br />South Euclid, Ohio 44118</div>
            </div>
            <div className="li">
              <div className="k"><img src={R("iconCall","assets/icon-call.svg")} alt="" />Schedule</div>
              <div className="v">(216) 555-0114</div>
            </div>
          </div>
        </div>
      </div>
      <div className="cred-map fade">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d1718.5234168376255!2d-81.53184609556696!3d41.52071803267015!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sus!4v1780367068800!5m2!1sen!2sus"
          title="North Coast Soundworks — Cleveland, Ohio"
          loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade"></iframe>
      </div>
    </SectionFrame>
  );
}

Object.assign(window, { Editorial, SourceEditorial, McepSection, Credentials });
