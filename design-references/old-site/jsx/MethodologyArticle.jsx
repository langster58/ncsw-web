function MethodologyHero({ eyebrow, action, actionHref, heading, lead, meta, image, imageAlt }) {
  return (
    <SectionFrame className="article-hero" index={eyebrow} action={action} actionHref={actionHref}>
      <SectionIntro headingAs="h1" heading={heading} lead={lead} />
      {meta && <div className="article-byline">{meta}</div>}
      {image && (
        <figure className="article-media fade">
          <img src={image} alt={imageAlt || ""} />
        </figure>
      )}
    </SectionFrame>
  );
}

function ArticleSection({ label, heading, lead, children }) {
  return (
    <SectionFrame className="article-section" label={label}>
      <SectionIntro heading={heading} lead={lead} />
      {children}
    </SectionFrame>
  );
}

function ArticleFigure({ src, alt, caption, diagram }) {
  return (
    <figure className={"article-figure fade" + (diagram ? " article-figure--diagram" : "")}>
      <img src={src} alt={alt || ""} />
      {caption && <figcaption dangerouslySetInnerHTML={{ __html: caption }} />}
    </figure>
  );
}

function ArticleChart({ id, caption }) {
  return (
    <figure className="article-chart fade">
      <div className="article-chart-box" id={id} aria-label="Subwoofer value frontier chart"></div>
      {caption && <figcaption dangerouslySetInnerHTML={{ __html: caption }} />}
    </figure>
  );
}

function ArticleEquation({ note }) {
  return (
    <div className="article-equation fade">
      <div className="article-equation-line">
        <span>V<sub>d</sub></span>
        <span className="op">=</span>
        <span>S<sub>d</sub></span>
        <span className="op">x</span>
        <span>X<sub>max</sub></span>
      </div>
      <p>{note}</p>
    </div>
  );
}

function ArticleCallout({ children }) {
  return (
    <div className="article-callout fade">
      <p>{children}</p>
    </div>
  );
}

function ArticleSteps({ steps }) {
  return (
    <div className="article-steps">
      {steps.map((step) => (
        <div className="article-step" key={step.title}>
          <b>{step.title}</b>
          <p>{step.body}</p>
        </div>
      ))}
    </div>
  );
}

function MethodologyDoor({ card, current }) {
  const content = (
    <React.Fragment>
      <div className="mc-door-media">
        <div className="mc-door-bg" style={{ backgroundImage: `url('${card.image}')` }}></div>
        <span className="mc-door-label">{card.label}</span>
      </div>
      <div className="mc-door-body">
        <p className="mc-door-greek">{card.copy}</p>
        {card.href && !current && (
          <span className="door">Continue reading <IconArrow s={15} /></span>
        )}
      </div>
    </React.Fragment>
  );
  if (card.href && !current) {
    return <a className="mc-door" href={card.href}>{content}</a>;
  }
  return <div className="mc-door" aria-disabled={card.href ? undefined : "true"} aria-current={current ? "page" : undefined}>{content}</div>;
}

function MethodologyRelated({ cards, current }) {
  return (
    <SectionFrame className="article-related" label="Keep reading" action="Back to methodology" actionHref="North Coast Homepage.html#methodology-intro">
      <CardGrid className="mc-doors">
        {cards.map((card) => <MethodologyDoor key={card.label} card={card} current={card.key === current} />)}
      </CardGrid>
    </SectionFrame>
  );
}

function useArticleReveal(dep) {
  React.useEffect(() => {
    const reveal = (el) => el.classList.add("in");
    const remaining = () => document.querySelectorAll(".fade:not(.in)");
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!("IntersectionObserver" in window) || reduce) {
      remaining().forEach(reveal);
      return undefined;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { reveal(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    remaining().forEach((el) => io.observe(el));
    // Safety net so the page can NEVER ship blank if the observer is slow or never
    // fires: reveal anything already in view on the next frame, then force-reveal
    // everything still hidden shortly after. Content visibility never depends on
    // the animation succeeding.
    const revealInView = () => remaining().forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.98) reveal(el);
    });
    const raf = requestAnimationFrame(revealInView);
    const fallback = setTimeout(() => remaining().forEach(reveal), 1100);
    return () => { io.disconnect(); cancelAnimationFrame(raf); clearTimeout(fallback); };
  }, [dep]);
}

Object.assign(window, {
  MethodologyHero,
  ArticleSection,
  ArticleFigure,
  ArticleChart,
  ArticleEquation,
  ArticleCallout,
  ArticleSteps,
  MethodologyRelated,
  useArticleReveal
});
