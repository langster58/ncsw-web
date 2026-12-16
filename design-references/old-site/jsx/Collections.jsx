// NCSW homepage — Build Collections + Featured build (build-log teaser)
const COLLECTIONS = [
  {
    tag: "SUV · hatch · wagon",
    img: R("patRef","media/pattern-reference.png"),
    title: "Cargo Infinite Baffle",
    desc: "The driver mounts to a baffle in the cargo floor and fires through it, using the space behind the seats as a free-air enclosure. No box to build, and the most cone area the vehicle can give.",
    meta: [["Enclosure", "Free-air"], ["Best for", "SUV · Hatch"]],
  },
  {
    tag: "SUV · hatch · wagon",
    img: R("patFloor","media/pattern-floor.png"),
    title: "Cargo Fabricated Sealed",
    desc: "A sealed enclosure fabricated to the cargo bay's exact dimensions and solved for the specific driver. Tight, predictable output that survives a daily-driven load floor.",
    meta: [["Enclosure", "Fabricated sealed"], ["Best for", "SUV · Hatch"]],
  },
  {
    tag: "Sedan · coupe",
    img: R("patFront","media/pattern-frontstage.png"),
    title: "Trunk Infinite Baffle",
    desc: "The driver mounts to the rear deck and fires into the cabin, with the trunk acting as the enclosure. A clean, hidden low end that uses no trunk floor space.",
    meta: [["Enclosure", "Free-air"], ["Best for", "Sedan · Coupe"]],
  },
];

function Collections() {
  return (
    <SectionFrame id="collections" screenLabel="Sub-stage Alignments" index="04" label="Sub-stage" action="All alignments">
      <SectionIntro
        heading="Sub-stage fabrication & alignment"
        lead="The sub-stage is defined as much by where the driver lives as by the driver itself. Most vehicles resolve to one of a few alignments, each a different trade between output, space, and how the enclosure is built. These are the three we fabricate most; the full breakdown lives on the enclosure methodology page."
      />
      <CardGrid className="coll-grid">
        {COLLECTIONS.map((c) => (
          <div className="coll fade" key={c.title}>
            <div className="coll-img">
              <span className="tag">{c.tag}</span>
              <img src={c.img} alt={c.title} />
            </div>
            <div className="coll-body">
              <h4>{c.title}</h4>
              <p className="desc">{c.desc}</p>
              <div className="coll-meta">
                {c.meta.map(([k, v]) => (
                  <div className="m" key={k}><div className="k">{k}</div><div className="v">{v}</div></div>
                ))}
              </div>
              <div className="coll-door"><a className="door">See the alignment <IconArrow s={15} /></a></div>
            </div>
          </div>
        ))}
      </CardGrid>
    </SectionFrame>
  );
}

function Featured() {
  const specs = [
    ["Subwoofer", "Adire Kali 18 · infinite baffle"],
    ["Front stage", "Audiofrog GB60 · GB15 · GS8ND2"],
    ["Signal", "Helix M6 DSP"],
    ["Mono amp", "DS18 FRP 3.5K"],
  ];
  return (
    <section className="featured" id="featured" data-screen-label="Featured build">
      <div className="container section">
        <SectionOpener index="05" label="Build log" action="All build logs" />
        <div className="featured-grid fade">
          <div className="featured-media">
            <div className="stamp"><span className="dot"></span><span className="l">In the bay · 2018 Golf Alltrack</span></div>
            <img src={R("golf","media/build-golf-alltrack.jpg")} alt="2018 Volkswagen Golf Alltrack" />
            <div className="ovl"></div>
          </div>
          <div className="featured-info">
            <span className="veh-mono">2018 VW Golf Alltrack · Infinite-baffle build</span>
            <h3>Reference-tier bass that keeps the cargo floor flat.</h3>
            <p className="blurb">
              No enclosure — a single Adire Kali 18 is mounted infinite-baffle, using the cargo area as
              its back chamber for effortless, low-distortion extension. A Helix M6 DSP corrects and
              crosses an Audiofrog GB60 / GB15 / GS8ND2 front stage; a DS18 FRP 3.5K mono amp hands the
              Kali every watt it asks for.
            </p>
            <div className="featured-specs">
              {specs.map(([k, v]) => (
                <div className="sp" key={k}><div className="k">{k}</div><div className="v">{v}</div></div>
              ))}
            </div>
            <a className="door">Read the full build log <IconArrow s={15} /></a>
          </div>
        </div>
      </div>
    </section>
  );
}

Object.assign(window, { Collections, Featured });
