// NCSW homepage — Section 02: "How it works" packages intro + the build-planner PLP.
// The planner (Ymmt → VehicleReveal → PLP table) lives in its own tab now and is
// NOT rendered or linked from the homepage section — these helpers are kept here
// so the standalone planner page can reuse them.

// ---------- the build-planner PLP ----------
// Auto-size the embedded PLP iframe to its content height (same-origin) so the
// frame never scrolls; the table inside keeps its own 8-row scroll region.
function fitPlpFrame(f) {
  try {
    const d = f.contentDocument;
    const setH = () => {
      const page = d.querySelector(".page");
      const h = Math.ceil((page ? page.scrollHeight : d.body.scrollHeight)) + 2;
      if (h > 60) f.style.height = h + "px";
    };
    setH();
    if (window.ResizeObserver) { const ro = new ResizeObserver(setH); ro.observe(d.body); }
    d.defaultView.addEventListener("resize", setH);
    setTimeout(setH, 300); setTimeout(setH, 900);
  } catch (e) { /* cross-origin or not ready — leave CSS height */ }
}

function ChevDown() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6"/></svg>;
}

function Ymmt({ sel, onChange }) {
  const vehicles = window.NCSW_VEHICLES;
  const years = [...new Set(vehicles.map((v) => v.year))].sort((a, b) => b - a);
  const makes = [...new Set(vehicles.filter((v) => v.year === sel.year).map((v) => v.make))];
  const models = [...new Set(vehicles.filter((v) => v.year === sel.year && v.make === sel.make).map((v) => v.model))];
  const trims = [...new Set(vehicles.filter((v) => v.year === sel.year && v.make === sel.make && v.model === sel.model).map((v) => v.trim))];

  const Field = ({ label, value, options, disabled, onPick }) => (
    <div className={"sel" + (disabled ? " is-disabled" : "") + (value ? " is-filled" : "")}>
      <label>{label}</label>
      <select value={value || ""} disabled={disabled}
        onChange={(e) => onPick(e.target.value)}>
        <option value="" disabled>Select {label.toLowerCase()}</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      <span className="ychev"><ChevDown /></span>
    </div>
  );

  return (
    <div className="ymmt-in">
      <div className="ymmt-row">
        <Field label="Year" value={sel.year ? String(sel.year) : ""} options={years.map(String)}
          onPick={(v) => onChange({ year: Number(v), make: "", model: "", trim: "" })} />
        <Field label="Make" value={sel.make} options={makes} disabled={!sel.year}
          onPick={(v) => onChange({ year: sel.year, make: v, model: "", trim: "" })} />
        <Field label="Model" value={sel.model} options={models} disabled={!sel.make}
          onPick={(v) => onChange({ year: sel.year, make: sel.make, model: v, trim: "" })} />
        <Field label="Trim" value={sel.trim} options={trims} disabled={!sel.model}
          onPick={(v) => onChange({ year: sel.year, make: sel.make, model: sel.model, trim: v })} />
      </div>
    </div>
  );
}

function OvBlock({ label, children }) {
  return (
    <div className="ov-block">
      <div className="ov-k">{label}</div>
      <p className="ov-p">{children}</p>
    </div>
  );
}

function VehicleReveal({ vehicle, count }) {
  const ov = vehicle.overview;
  return (
    <div className="reveal-in">
      <div className="reveal-copy">
        <div className="kicker">Your vehicle</div>
        <h3 className="reveal-h">{vehicle.year} {vehicle.make} {vehicle.model}</h3>
        <p className="reveal-count"><b>{count} packages</b> for your {vehicle.model} {vehicle.trim} — choose your bass tier, the rest is already engineered.</p>
        {ov ? (
          <div className="ov-layers">
            <OvBlock label="Overview">{ov.whatItIs}</OvBlock>
            <OvBlock label="Cabin & enclosure fit">{ov.cabin}</OvBlock>
            <OvBlock label="Head unit, signal & chimes">{ov.headUnit}</OvBlock>
            <p className="ov-disclosure">{ov.disclosure}</p>
          </div>
        ) : (
          <div className="chips">
            <span className="chip"><span className="k">Body</span> {vehicle.body}</span>
            <span className="chip"><span className="k">Seats</span> {vehicle.seats}</span>
            <span className="chip"><span className="k">Factory</span> {vehicle.factory}</span>
            <span className="chip"><span className="k">Cabin</span> {vehicle.note}</span>
          </div>
        )}
      </div>
      <div className="reveal-img">
        {vehicle.img
          ? <img src={vehicle.img} alt={vehicle.make + " " + vehicle.model} />
          : <div className="fpo"><span>{vehicle.make} {vehicle.model}</span></div>}
      </div>
    </div>
  );
}

// Borderless facet: mono label + value + caret, with an invisible native
// select overlaid so the caret sits right after the value.
function Facet({ label, value, onChange, options }) {
  return (
    <span className="facet">
      <span className="facet-k">{label}</span>
      <span className="facet-ctl">
        <span className="facet-v">{value}</span>
        <ChevDown />
        <select value={value} onChange={(e) => onChange && onChange(e.target.value)}>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </span>
    </span>
  );
}

function pdpHref(vehicle, b) {
  return "Package.html?pkg=" + encodeURIComponent(b.id) + "&veh=" + encodeURIComponent(vehicle.id);
}

const PCOLS = ["15%", "30%", "21%", "19%", "10%", "5%"];
function PCols() {
  return <colgroup>{PCOLS.map((w, i) => <col key={i} style={{ width: w }} />)}</colgroup>;
}

function BuildRow({ b, vehicle }) {
  const go = () => { window.location.href = pdpHref(vehicle, b); };
  return (
    <tr className={"prow" + (b.pick ? " pick" : "")} onClick={go} tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter") go(); }}>
      <td className="c-tier">
        <div className="c-tier-top">
          <span className="t">{b.tier}</span>
        </div>
        <span className="topo">{b.topo}</span>
      </td>
      <td className="c-sub">{b.sub} <span className="dim">· {b.size}″{b.subCount > 1 ? " ×" + b.subCount : ""}</span>{b.frontSub && <span className="fs">+ {b.frontSub} front sub</span>}</td>
      <td className="c-stage">{window.NCSW_FRONT_STAGE}</td>
      <td className="c-dsp">{b.dsp} <span className="dim">{b.dspMode} · <span className="data">${b.dspPrice}</span></span></td>
      <td className="c-price num">${b.price.toLocaleString()}</td>
      <td className="c-vp"><span className="vp-arrow"><IconArrow s={16} /></span></td>
    </tr>
  );
}

const PLP_DEFAULTS = {
  tier: "All", topo: "Both",
  inputSignal: "NCSW Pick", componentSet: "NCSW Pick", compAmp: "NCSW Pick",
  subwoofer: "NCSW Pick", subAmp: "NCSW Pick",
  subCount: "All", subSize: "All", price: "All",
  sort: "Price Ascending",
};
const PICK_FACETS = ["inputSignal", "componentSet", "compAmp", "subwoofer", "subAmp"];
const PRICE_RANGES = {
  "All": null,
  "Under $2k": [0, 1999],
  "$2k–$3k": [2000, 2999],
  "$3k–$4k": [3000, 3999],
  "$4k+": [4000, Infinity],
};

function Plp({ vehicle, onPick }) {
  return (
    <div className="plp fade">
      {/* Packages lead — the table is the primary action and follows directly. */}
      <HowItWorksIntro
        withChain={false}
        heading={<React.Fragment>Select from thousands of<br />NCSW engineered systems</React.Fragment>}
        lead="We evaluate individual audio components and determine their appropriateness for fitment as a system. We consider everything from the playback of tones over factory speakers for collision avoidance, the safety of hands free call audio routing, to the calculation of weighted averages of electromechanical properties of speakers. Doing so allows us to offer higher performance sound reproduction  and greater attention to detail at lower prices."
      />

      {/* Packages table — YMMT vehicle selector is now inline in the table header row */}
      <div className="plp-embed">
        <div className="plp-table-host">
          {window.PackagesTable ? React.createElement(window.PackagesTable) : null}
        </div>
      </div>
    </div>
  );
}

function Packages({ vehicle, onPick }) {
  return (
    <SectionFrame id="packages" screenLabel="Packages — how it works" index="01" label="Our packages">
      <Plp vehicle={vehicle} onPick={onPick} />
    </SectionFrame>
  );
}

Object.assign(window, { Packages, Plp });
