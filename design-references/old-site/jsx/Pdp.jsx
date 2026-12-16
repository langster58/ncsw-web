// North Coast Soundworks — Package Detail Page (PDP).
// Reads ?pkg=<buildId>&veh=<vehicleId>, resolves the engineered package for
// that vehicle (applying the same factory-signal routing as the PLP), and
// presents the finished system: spec sheet, what's included, signal notes,
// and the ladder of other tiers for the same vehicle.

function getParams() {
  const q = new URLSearchParams(window.location.search);
  return { pkg: q.get("pkg"), veh: q.get("veh") };
}

// Apply the PLP's factory-signal routing so the PDP matches what was clicked.
function routeBuild(b, vehicle) {
  const needsCorrection = vehicle && vehicle.signal === "needs-correction";
  if (needsCorrection && b.dsp === "Zapco HB46") {
    return { ...b, dsp: "Helix MINI", dspMode: "Auto-EQ", dspPrice: 599, price: b.price + 349 };
  }
  return b;
}

function pdpHref(vehId, b) {
  return "Package.html?pkg=" + encodeURIComponent(b.id) + "&veh=" + encodeURIComponent(vehId);
}

function SpecRow({ k, v, sub, accent }) {
  return (
    <div className="pdp-spec-row">
      <span className="k">{k}</span>
      <span className={"v" + (accent ? " accent" : "")}>{v}{sub && <span className="sub">{sub}</span>}</span>
    </div>
  );
}

function Included({ label, body }) {
  return (
    <div className="incl">
      <div className="incl-k"><span className="tk"><IconTick s={15} /></span>{label}</div>
      <p className="incl-b">{body}</p>
    </div>
  );
}

function Pdp() {
  const { pkg, veh } = getParams();
  const vehicle = window.NCSW_VEHICLES.find((v) => v.id === veh) || window.NCSW_VEHICLES[0];
  const rawBuild = window.NCSW_BUILDS.find((b) => b.id === pkg) || window.NCSW_BUILDS[0];
  const b = routeBuild(rawBuild, vehicle);
  const needsCorrection = vehicle.signal === "needs-correction";

  // The ladder of NCSW picks (one per tier) for this vehicle, routed + priced.
  const tierOrder = ["Entry", "Mid", "Upper", "Reference"];
  const ladder = window.NCSW_BUILDS
    .filter((x) => x.pick)
    .map((x) => routeBuild(x, vehicle))
    .sort((a, c) => tierOrder.indexOf(a.tier) - tierOrder.indexOf(c.tier));

  const enclosureCopy = {
    "Fab. sealed": "Vehicle-specific sealed enclosure, fabricated to the cabin — tight, accurate, and invisible in the cargo space.",
    "Fab. ported": "Vehicle-specific ported enclosure, tuned to the driver and the cabin gain — more output for the same driver, fabricated to fit.",
  };

  React.useEffect(() => {
    document.title = b.tier + " · " + vehicle.year + " " + vehicle.make + " " + vehicle.model + " — North Coast Soundworks";
  }, []);

  return (
    <div className="app pdp">
      <Navbar />

      <div className="pdp-head" data-screen-label={"PDP — " + b.tier}>
        <div className="container">
          <nav className="crumbs">
            <a href="North Coast Homepage.html">Packages</a>
            <span className="sep">/</span>
            <a href={"North Coast Homepage.html#packages"}>{vehicle.year} {vehicle.make} {vehicle.model}</a>
            <span className="sep">/</span>
            <span className="here">{b.tier} · {b.topo}</span>
          </nav>

          <div className="pdp-head-grid">
            <div className="pdp-head-main">
              <div className="pdp-badges">
                <span className={"badge " + (b.pick ? "pick" : "simple")}>{b.pick ? "NCSW Pick" : "Simpler install"}</span>
                <span className="topo-tag">{b.topo}</span>
              </div>
              <h1>{b.tier} system</h1>
              <p className="pdp-veh">Engineered for your <b>{vehicle.year} {vehicle.make} {vehicle.model}</b> {vehicle.trim} — the {b.sub} runs as the tier anchor, with the front stage held constant.</p>
            </div>

            <div className="pdp-price-card">
              <div className="price">${b.price.toLocaleString()}</div>
              <div className="price-note">Installed · all-in</div>
              <div className="price-sub">Gear, enclosure fabrication, electrical, and labor — one price. No quote, no upsell, no hardware markup.</div>
              <a className="btn-primary" href="#schedule">Schedule install <IconArrow s={15} /></a>
              <a className="btn-ghost" href="North Coast Homepage.html#packages">Back to packages</a>
            </div>
          </div>
        </div>
      </div>

      <div className="pdp-body container">
        <div className="pdp-main">
          <section className="pdp-block">
            <div className="pdp-block-head"><span className="idx">01</span><h2>The system</h2></div>
            <div className="pdp-spec">
              <SpecRow k="Subwoofer · anchor" v={b.sub} sub={b.size + "″ · the only thing that changes by tier"} accent />
              {b.frontSub && <SpecRow k="Front sub" v={b.frontSub} sub="Midbass support under the dash" />}
              <SpecRow k="Front stage" v={window.NCSW_FRONT_STAGE} sub="Constant across every tier — the foundation" />
              <SpecRow k="Signal processing" v={b.dsp} sub={b.dspMode + " · $" + b.dspPrice} />
              <SpecRow k="Enclosure" v={b.enclosure} sub="Fabricated for this vehicle, not off-the-shelf" />
            </div>
          </section>

          <section className="pdp-block">
            <div className="pdp-block-head"><span className="idx">02</span><h2>What's included</h2></div>
            <div className="incl-grid">
              <Included label="Gear" body={"Every component above — " + b.sub + ", the " + window.NCSW_FRONT_STAGE + " front stage, and the " + b.dsp + " processor. Specified, not suggested."} />
              <Included label="Enclosure fabrication" body={enclosureCopy[b.enclosure] || "A vehicle-specific enclosure, fabricated in-house to the cabin and the driver."} />
              <Included label="Electrical" body="The Big 3 upgrade and dedicated power and ground runs sized to the system — so the amplifier sees clean voltage under load." />
              <Included label="Labor & tuning" body="Full installation by an MECP-certified installer, finished with measurement-based DSP tuning — measured, not eyeballed." />
            </div>
          </section>

          <section className="pdp-block">
            <div className="pdp-block-head"><span className="idx">03</span><h2>Signal & your vehicle</h2></div>
            <div className={"gate-note" + (needsCorrection ? " warn" : "")}>
              <span className="gn-k">Signal</span>
              {needsCorrection
                ? "Your " + vehicle.make + "'s factory EQ needs correction — the Helix MINI ($599) is the DSP floor on this trim, flattening the curve before tuning. The manual-tune option isn't viable here."
                : "Full-range factory signal — the manual-tune DSP (Zapco HB46, $250) is viable at this tier."}
            </div>
            {vehicle.overview && (
              <div className="pdp-overview">
                <div className="ov-block">
                  <div className="ov-k">Head unit, signal &amp; chimes</div>
                  <p className="ov-p">{vehicle.overview.headUnit}</p>
                </div>
                <p className="ov-disclosure">{vehicle.overview.disclosure}</p>
              </div>
            )}
          </section>
        </div>

        <aside className="pdp-aside">
          <div className="pdp-photo">
            <img src={R("productSub","assets/product-sub.png")} alt="Subwoofer driver" />
            <span className="pdp-photo-cap">{b.sub}</span>
          </div>

          <div className="pdp-ladder">
            <div className="pdp-ladder-head">The ladder for this vehicle</div>
            {ladder.map((x) => {
              const cur = x.tier === b.tier;
              return (
                <a key={x.tier} className={"pdp-ladder-row" + (cur ? " cur" : "")} href={cur ? undefined : pdpHref(vehicle.id, window.NCSW_BUILDS.find((o) => o.pick && o.tier === x.tier))}>
                  <span className="lr-tier">{x.tier}</span>
                  <span className="lr-sub">{x.sub}</span>
                  <span className="lr-price">${x.price.toLocaleString()}</span>
                </a>
              );
            })}
            <a className="pdp-ladder-all" href="North Coast Homepage.html#packages">All packages for the {vehicle.model} <IconArrow s={14} /></a>
          </div>
        </aside>
      </div>

      <section className="pdp-schedule" id="schedule" data-screen-label="PDP — schedule">
        <div className="container">
          <div className="sched-grid">
            <div>
              <span className="kicker" style={{ color: "rgba(255,255,255,.55)" }}>Cleveland, OH · MECP certified</span>
              <h2>Schedule this install.</h2>
              <p>One price, engineered for your {vehicle.make} {vehicle.model}. We confirm the fitment, hold the gear, and book the bay.</p>
            </div>
            <div className="sched-cta">
              <div className="sched-price"><span className="amt">${b.price.toLocaleString()}</span><span className="lab">Installed · all-in</span></div>
              <a className="btn-primary lg" href="#">Schedule install <IconArrow s={16} /></a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

Object.assign(window, { Pdp });
