// NCSW homepage — shared icons + Navbar + Footer
function IconArrow({ s = 15 }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square"><path d="M5 12h13M12 6l6 6-6 6"/></svg>;
}
function IconChev({ s = 14 }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6"/></svg>;
}
function IconTick({ s = 16 }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.3l2.4 2.4 4.6-5"/></svg>;
}
window.IconArrow = IconArrow; window.IconChev = IconChev; window.IconTick = IconTick;

function cx() {
  return Array.from(arguments).filter(Boolean).join(" ");
}

function SectionAction({ action, href }) {
  if (!action) return null;
  if (React.isValidElement(action)) return action;
  const Tag = href ? "a" : "a";
  return <Tag className="door" {...(href ? { href } : {})}>{action} <IconArrow s={15} /></Tag>;
}

function SectionOpener({ index, label, action, actionHref }) {
  const text = [index, label].filter(Boolean).join(" / ");
  return (
    <div className="opener">
      <span className="idx">{text}</span>
      <SectionAction action={action} href={actionHref} />
    </div>
  );
}

function SectionFrame({ id, screenLabel, index, label, action, actionHref, children, className }) {
  const props = { className: cx("section container", className) };
  if (id) props.id = id;
  if (screenLabel) props["data-screen-label"] = screenLabel;
  return (
    <section {...props}>
      {(index || label || action) && <SectionOpener index={index} label={label} action={action} actionHref={actionHref} />}
      {children}
    </section>
  );
}

function SectionIntro({ heading, lead, children, className, headingAs = "h2" }) {
  const Heading = headingAs;
  const paras = Array.isArray(lead) ? lead : (lead ? [lead] : []);
  return (
    <div className={cx("section-intro fade", className)}>
      <Heading>{heading}</Heading>
      {paras.length > 0 && (
        <div className="section-intro-copy">
          {paras.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      )}
      {children}
    </div>
  );
}

function CardGrid({ children, className }) {
  return <div className={cx("ncsw-grid ncsw-grid--cards", className)}>{children}</div>;
}

function FeatureGrid({ children, className }) {
  return <div className={cx("ncsw-grid ncsw-grid--feature", className)}>{children}</div>;
}

Object.assign(window, { SectionAction, SectionOpener, SectionFrame, SectionIntro, CardGrid, FeatureGrid });

const NAV_LINKS = [
  { label: "Packages", href: "North Coast Homepage.html#packages" },
  { label: "Subwoofers", href: "methodology-subwoofers.html" },
  { label: "Install Types", href: "North Coast Homepage.html" },
  { label: "Editorial", href: "North Coast Homepage.html" },
  { label: "About", href: "North Coast Homepage.html" },
  { label: "Location", href: "North Coast Homepage.html#location" },
];

function Navbar() {
  const [open, setOpen] = React.useState(false);
  const active = window.NCSW_ACTIVE_NAV || "";
  return (
    <React.Fragment>
      <header className="nav" data-screen-label="Nav">
        <div className="nav-inner container">
          <a className="nav-brand" href="North Coast Homepage.html" title="North Coast Soundworks">
            <img className="word" src={R("wordmark","assets/NCSW-wordmark.svg")} alt="North Coast Soundworks" />
          </a>
          <nav className="nav-menu">
            {NAV_LINKS.map((l) => <a key={l.label} className="nav-link" href={l.href} aria-current={active === l.label ? "page" : undefined}>{l.label}</a>)}
          </nav>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <a className="nav-cta" href="tel:+12165550114">Call now <IconArrow s={14} /></a>
            <div className="nav-burger" onClick={() => setOpen(!open)}><span></span><span></span><span></span></div>
          </div>
        </div>
      </header>
      <div className={"mobile-menu" + (open ? " open" : "")}>
        {NAV_LINKS.concat([{ label: "Call now", href: "tel:+12165550114" }]).map((l) => <a key={l.label} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>)}
      </div>
    </React.Fragment>
  );
}

function Footer() {
  const cols = [
    { h: "Systems", links: ["Packages", "Subwoofers", "Front stages", "Amplifiers", "DSP & tuning"] },
    { h: "Read", links: ["Editorial", "Build logs", "Reviews", "The value frontier"] },
    { h: "Shop", links: ["About", "Cleveland, OH", "Schedule install", "Call (216) 555-0114"] },
  ];
  return (
    <footer className="footer" data-screen-label="Footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <img src={R("wordmark","assets/NCSW-wordmark.svg")} alt="North Coast Soundworks" />
            <p>Cleveland's MECP-certified car-audio installation specialist. Factory-integrated systems, engineered for one vehicle and priced installed.</p>
          </div>
          {cols.map((c) => (
            <div className="footer-col" key={c.h}>
              <div className="h">{c.h}</div>
              {c.links.map((l) => <a key={l}>{l}</a>)}
            </div>
          ))}
        </div>
        <div className="footer-bot">
          <span className="cr">© 2026 North Coast Soundworks</span>
          <span className="mecp">MECP Certified · Cleveland OH · Pre-engineered · Installed · Tuned</span>
        </div>
      </div>
    </footer>
  );
}

Object.assign(window, { Navbar, Footer });
