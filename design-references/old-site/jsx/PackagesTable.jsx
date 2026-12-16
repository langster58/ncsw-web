(function(){

const { useState, useRef, useLayoutEffect, useEffect, useMemo, useCallback } = React;
// embed mode (?embed=1): drop the eyebrow + vehicle header and fill the host container,
// for use inside a landing-page section that already provides the heading.
const EMBED = true;
// mode=scroll: tablet/desktop infinite-scroll list (lazy-loaded) instead of paging.
const MODE = "scroll";

/* ----------------------------------------------------------------------
   DATA — a parametric catalog. NCSW picks (the default) reduce a large
   configuration space to a small set; loosening filters balloons the count.
   The layout is volume-independent: only the page TOTAL changes.
---------------------------------------------------------------------- */
const SUBS = [
  { brand:"Crescendo Forte v2", sizes:["10\"","12\""], tier:"Entry",     base:1690 },
  { brand:"Sundown SA Classic", sizes:["10\"","12\"","15\""], tier:"Mid", base:1990 },
  { brand:"Fi Car Audio HC",    sizes:["12\"","15\""], tier:"Upper",     base:2790 },
  { brand:"Sundown ZV6",        sizes:["12\"","15\"","18\""], tier:"Reference", base:4490 },
  { brand:"Adire Kali",         sizes:["15\"","18\""], tier:"Reference", base:5290 },
  { brand:"NVX VCW v3",         sizes:["10\"","12\"","15\""], tier:"Entry", base:1740 },
  { brand:"DD Audio 700",       sizes:["12\"","15\""], tier:"Mid",       base:2240 },
  { brand:"Skar EVL",           sizes:["12\"","15\""], tier:"Mid",       base:2090 },
  { brand:"Adire Maelstrom X",   sizes:["15\"","18\""], tier:"Beyond",    base:6800 },
];
const TOPO   = ["2-way","3-way"];
const FRONTS = ["Stevens + SEAS MB6","Hybrid Audio Mirus","Audiofrog GB60 / GB15"];
const SIGNALS= ["Zapco HB 46 II 4A","Helix Mini MK2","Helix Pro MK3"];
const SUBAMPS= ["Helix Amplify 206","Helix DSP Ultra","Sundown SAE-1000","DS18 FRP 3.5K"];
const COMPAMPS = ["Helix MINI","Helix DSP.3","Helix Amplify 206","Zapco ST-4X"];
const COUNTS = ["Single","Dual"];
const TIER_ORDER = { Entry:0, Mid:1, Upper:2, Reference:3, Beyond:4 };
const sizeAdd = { '10"':0, '12"':260, '15"':720, '18"':1280 };
const dollars = n => "$" + n.toLocaleString("en-US");
// stable pseudo-random in [0,1) seeded by an integer (so mock values don't churn on re-render)
const seed = (n) => { const x = Math.sin((n+1) * 99.137) * 10000; return x - Math.floor(x); };
const FRONT_SUBS = ["Stevens MB-8", "SEAS L16", "Dayton RSS"];
const ENC_TYPES = ["Sealed", "Ported", "Infinite baffle"];
const encVol = { '10"':0.6, '12"':0.9, '15"':1.4, '18"':2.2 };
const monoWattsOf = { "Helix Amplify 206":600, "Helix DSP Ultra":950, "Sundown SAE-1000":1000, "DS18 FRP 3.5K":3500 };

// Full catalog (cartesian-ish). Volume is arbitrary; pagination is volume-independent.
const CATALOG_FULL = (() => {
  const rows = []; let i = 0;
  for (const s of SUBS)
    for (const size of s.sizes)
      for (const topo of TOPO)
        for (let f = 0; f < FRONTS.length; f++)
          for (let sg = 0; sg < SIGNALS.length; sg++)
            for (let ca = 0; ca < COMPAMPS.length; ca++)
            for (let a = 0; a < SUBAMPS.length; a++)
              for (const count of COUNTS) {
                const price = s.base + sizeAdd[size] + f*180 + a*150 + ca*120 + (count==="Dual"?900:0) + sg*90;
                const cnt = count==="Dual" ? 2 : 1;
                const encType = ENC_TYPES[Math.floor(seed(i*3+1) * ENC_TYPES.length)];
                const enclosure = encType === "Infinite baffle"
                  ? "IB"
                  : encType + " · " + (encVol[size] * cnt).toFixed(1) + " ft³";
                const vscore = Math.max(38, Math.min(99,
                  Math.round(50 + TIER_ORDER[s.tier]*10 + (seed(i*7+3)-0.5)*22)));
                rows.push({
                  id: i,
                  tier: s.tier, topo, sub: s.brand + " " + size.replace('"','') ,
                  size, count, subCount: cnt,
                  front: FRONTS[f], frontSub: topo === "3-way" ? FRONT_SUBS[Math.floor(seed(i*11+4)*FRONT_SUBS.length)] : "—",
                  signal: SIGNALS[sg], camp: COMPAMPS[ca], subamp: SUBAMPS[a],
                  enclosure, vscore, monoWatts: (monoWattsOf[SUBAMPS[a]] || 600) * cnt, price,
                });
                i++;
              }
  return rows;
})();
// "All configurations" demo set — sized to 1,738 rows to show the high-volume state.
const CATALOG = CATALOG_FULL.slice(0, 1738);
const PMIN = Math.floor(Math.min(...CATALOG.map(r=>r.price)) / 100) * 100;
const PMAX = Math.ceil(Math.max(...CATALOG.map(r=>r.price)) / 100) * 100;
const SUBOPTS = [...new Set(CATALOG.map(r=>r.sub))].sort();

// NCSW picks: the curated default — a tight set of house builds (two sizes per driver).
const PICKS = (() => {
  const out = [];
  for (const s of SUBS)
    for (const size of s.sizes.slice(0, 2)) {
      const sub = s.brand + " " + size.replace('"','');
      const topo = s.tier === "Entry" ? "2-way" : "3-way";
      const row = CATALOG_FULL.find(r => r.sub===sub && r.count==="Single" && r.topo===topo
        && r.front===FRONTS[0] && r.signal===SIGNALS[0] && r.camp===COMPAMPS[0] && r.subamp===SUBAMPS[0]);
      if (row) out.push(row);
    }
  return out.sort((a,b) => a.price - b.price);
})();

// Rows are link surfaces: the whole row navigates on click/tap, and the pinned
// price cell carries a real <a> so keyboard, screen readers, and cmd/middle-click
// get native link behavior. render(r, href) — only the price cell uses href.
const COLS = [
  { key:"price", label:"Price", w:108, stickyLeft:true, sort:"price", render:(r, href) =>
      <a href={href} className="ptrow-link font-text font-semibold tnum text-ink text-[14px]"
         aria-label={r.sub + " package, " + r.tier + " tier, " + dollars(r.price) + ", view details"}>{dollars(r.price)}</a> },
  { key:"tier", label:"Tier", w:104, sort:"tier", render:r =>
      <span className="font-text text-ink2 text-[13.5px]">{r.tier}</span> },
  { key:"vscore", label:"Value Score", w:116, sort:"vscore", render:r => (
      <div className="flex items-center gap-2">
        <span className="font-text tnum text-ink2 text-[13.5px]">{r.vscore}</span>
        <span className="inline-block w-[34px] h-[4px] rounded-full bg-line overflow-hidden align-middle">
          <span className="block h-full rounded-full bg-accent" style={{ width: r.vscore + "%" }}></span>
        </span>
      </div>) },
  { key:"signal", label:"Signal Processor", w:158, render:r => <span className="font-text text-ink2 text-[13.5px]">{r.signal}</span> },
  { key:"cset", label:"Component Set", w:198, render:r => <span className="font-text text-ink2 text-[13.5px]">{r.front}</span> },
  { key:"frontSub", label:"Front Sub", w:128, render:r => <span className="font-text text-ink2 text-[13.5px]">{r.frontSub}</span> },
  { key:"camp", label:"Multi CH Amp", w:150, render:r => <span className="font-text text-ink2 text-[13.5px]">{r.camp}</span> },
  { key:"subamp", label:"Mono Amp", w:158, render:r => <span className="font-text text-ink2 text-[13.5px]">{r.subamp}</span> },
  { key:"sub", label:"Subwoofer", w:192, render:r => <span className="font-text text-ink2 text-[13.5px]">{r.sub}</span> },
  { key:"enclosure", label:"Enclosure", w:150, render:r => <span className="font-text text-ink2 text-[13.5px]">{r.enclosure}</span> },
  { key:"size", label:"Sub Size", w:88, render:r => <span className="font-text tnum text-ink2 text-[13.5px]">{r.size}</span> },
  { key:"count", label:"Sub Count", w:96, render:r => <span className="font-text text-ink2 text-[13.5px]">{r.count}</span> },
  { key:"monoWatts", label:"Mono Amp Watts", w:138, render:r => <span className="font-text tnum text-ink2 text-[13.5px]">{r.monoWatts.toLocaleString("en-US")} W</span> },
];
// precomputed sticky offsets (cumulative from each edge)
const LEFT_OFF = (() => { const o=[]; let a=0; COLS.forEach((c,i)=>{ if(c.stickyLeft){o[i]=a;a+=c.w;} else o[i]=null; }); return o; })();
const RIGHT_OFF = (() => { const o=[]; let a=0; for(let i=COLS.length-1;i>=0;i--){ if(COLS[i].stickyRight){o[i]=a;a+=COLS[i].w;} else o[i]=null; } return o; })();
const LAST_LEFT = COLS.reduce((m,c,i)=>c.stickyLeft?i:m,-1);   // divider shadow on the last left-fixed col
const FIRST_RIGHT = COLS.findIndex(c=>c.stickyRight);
const MIN_ROW = 54;
const LEFT_FIXED_W = COLS.filter(c => c.stickyLeft).reduce((a, c) => a + c.w, 0);   // Price
const RIGHT_FIXED_W = COLS.filter(c => c.stickyRight).reduce((a, c) => a + c.w, 0);  // none since the chevron column was removed

// Custom horizontal scrollbar that spans ONLY the scrollable middle — i.e. between
// the left-fixed columns and the right-fixed chevron. The native horizontal bar is
// hidden (.noxbar) so no bar runs under the pinned columns.
function HScrollbar({ scrollRef, leftInset, rightInset }) {
  const trackRef = useRef(null), thumbRef = useRef(null);
  const [show, setShow] = useState(false);
  const sync = useCallback(() => {
    const sc = scrollRef.current, track = trackRef.current, thumb = thumbRef.current;
    if (!sc || !track) return;
    const sw = sc.scrollWidth, cw = sc.clientWidth, max = sw - cw;
    if (max <= 1) { setShow(false); return; }
    setShow(true);
    if (!thumb) return;
    const tw = track.clientWidth;
    const thumbW = Math.max(40, Math.round(Math.min(tw * 0.30, tw * cw / sw)));
    const x = (sc.scrollLeft / max) * (tw - thumbW);
    thumb.style.width = thumbW + "px";
    thumb.style.transform = "translateX(" + x + "px)";
  }, []);
  useEffect(() => {
    const sc = scrollRef.current; if (!sc) return;
    sync();
    sc.addEventListener("scroll", sync, { passive: true });
    const ro = new ResizeObserver(sync); ro.observe(sc);
    const ts = [setTimeout(sync, 150), setTimeout(sync, 600), setTimeout(sync, 1400)];
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
    return () => { sc.removeEventListener("scroll", sync); ro.disconnect(); ts.forEach(clearTimeout); };
  }, [sync]);
  const onDown = (e) => {
    const sc = scrollRef.current, track = trackRef.current, thumb = thumbRef.current;
    const tw = track.clientWidth, thumbW = thumb.clientWidth;
    const max = sc.scrollWidth - sc.clientWidth, denom = (tw - thumbW) || 1;
    const sx = e.clientX, ss = sc.scrollLeft;
    const move = (ev) => { sc.scrollLeft = ss + (ev.clientX - sx) * (max / denom); sync(); };
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); thumb.style.cursor = "grab"; };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
    thumb.style.cursor = "grabbing"; e.preventDefault();
  };
  return (
    <div ref={trackRef} className="absolute z-[40]"
      style={{ left: leftInset, right: rightInset, bottom: 0, height: 10, display: show ? "block" : "none" }}>
      <div className="absolute inset-x-0 top-[3px] h-[4px] rounded-full" style={{ background: "#eef0f3" }}></div>
      <div ref={thumbRef} onPointerDown={onDown}
        className="absolute top-[2px] left-0 h-[6px] rounded-full"
        style={{ background: "#cdd2da", touchAction: "none", cursor: "grab" }}></div>
    </div>
  );
}

function stickyStyle(ci, zebra) {
  const c = COLS[ci];
  if (!c.stickyLeft && !c.stickyRight) return {};
  // inline background so sticky cells cover scrolled content; the .ptrow:hover/:active
  // rules use !important to win over this when the row is interacted with
  const bg = zebra ? "#fafbfc" : "#ffffff";
  const s = { position:"sticky", background:bg, zIndex:10 };
  if (c.stickyLeft)  { s.left = LEFT_OFF[ci] + "px";  if (ci===LAST_LEFT)  s.boxShadow = "1px 0 0 #e7e9ee"; }
  if (c.stickyRight) { s.right = RIGHT_OFF[ci] + "px"; if (ci===FIRST_RIGHT) s.boxShadow = "-1px 0 0 #e7e9ee"; }
  return s;
}

/* ---------------------------------------------------------------------- */
function Chevron({dir="down", className=""}) {
  return (
    <svg className={className} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
      style={{transform: dir==="up"?"rotate(180deg)":"none"}}>
      <polyline points="6 9 12 15 18 9"/></svg>
  );
}

function PackagesTableMobile() {
  // ---- filter + sort model ----
  // Engineering axes default to "NCSW Pick": with all five on Pick, the table shows
  // only the curated builds (PICKS), collapsing the ~million-config space. Choosing a
  // specific value on any engineering axis opens the full catalog for that axis.
  // Customer axes (tier, topology, sub count/size, price) default to "All".
  const [tier, setTier] = useState("All");
  const [topo, setTopo] = useState("All");
  const [count, setCount] = useState("All");
  const [size, setSize] = useState("All");
  const [signal, setSignal] = useState("NCSW Pick");
  const [cset, setCset] = useState("NCSW Pick");
  const [camp, setCamp] = useState("NCSW Pick");
  const [sub, setSub] = useState("NCSW Pick");
  const [samp, setSamp] = useState("NCSW Pick");
  const [priceMin, setPriceMin] = useState(PMIN);
  const [priceMax, setPriceMax] = useState(PMAX);
  const [sortKey, setSortKey] = useState("price");
  const [sortDir, setSortDir] = useState(1);          // default Installed/price ascending
  const [sheet, setSheet] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeSheet = () => { setClosing(true); setTimeout(() => { setClosing(false); setSheet(false); }, 340); };
  // inline vehicle selector — YMMT state lives here so the dropdowns render in the table header
  const VEHICLES = window.NCSW_VEHICLES || [];
  const [vsel, setVsel] = useState({ year:"", make:"", model:"", trim:"" });
  const vyears = [...new Set(VEHICLES.map(v => v.year))].sort((a,b) => b-a);
  // row -> PDP navigation. The pinned price cell carries the real <a> (keyboard,
  // screen reader, cmd/middle-click); the row click is the pointer convenience.
  const vmatch = (vsel.year && vsel.make && vsel.model && vsel.trim)
    ? VEHICLES.find(v => v.year===vsel.year && v.make===vsel.make && v.model===vsel.model && v.trim===vsel.trim)
    : null;
  const pkgHref = (r) => "Package.html?pkg=" + encodeURIComponent(r.id) + (vmatch ? "&veh=" + encodeURIComponent(vmatch.id) : "");
  const rowNav = (e, href) => {
    if (e.target.closest("a, button, select, input, label")) return;   // real controls win
    const sel = window.getSelection && window.getSelection();
    if (sel && sel.toString()) return;                                  // text selection isn't a click
    if (e.metaKey || e.ctrlKey) { window.open(href, "_blank", "noopener"); return; }
    window.location.href = href;
  };
  const vmakes  = [...new Set(VEHICLES.filter(v => v.year  === vsel.year).map(v => v.make))];
  const vmodels = [...new Set(VEHICLES.filter(v => v.year  === vsel.year  && v.make  === vsel.make).map(v => v.model))];
  const vtrims  = [...new Set(VEHICLES.filter(v => v.year  === vsel.year  && v.make  === vsel.make && v.model === vsel.model).map(v => v.trim))];
  const [page, setPage] = useState(0);
  const [maxBtns, setMaxBtns] = useState(5);
  const [visible, setVisible] = useState(40);   // scroll mode: lazy-loaded row count
  const footerRef = useRef(null);
  const sentinelRef = useRef(null);

  // bottom sheet: self-contained within this frame (anchored to the bottom of the
  // table region). We do NOT expand the host iframe — the underlying page is untouched.
  useEffect(() => {
    document.documentElement.style.overflow = sheet ? "hidden" : "";
  }, [sheet]);

  const allPicks = signal==="NCSW Pick" && cset==="NCSW Pick" && camp==="NCSW Pick" && sub==="NCSW Pick" && samp==="NCSW Pick";

  const rows = useMemo(() => {
    let set = allPicks ? PICKS : CATALOG;
    set = set.filter(r =>
      (tier==="All" || r.tier===tier) &&
      (topo==="All" || r.topo===topo) &&
      (count==="All" || r.count===count) &&
      (size==="All" || r.size===size) &&
      (signal==="NCSW Pick" || r.signal===signal) &&
      (cset==="NCSW Pick" || r.front===cset) &&
      (camp==="NCSW Pick" || r.camp===camp) &&
      (sub==="NCSW Pick" || r.sub===sub) &&
      (samp==="NCSW Pick" || r.subamp===samp) &&
      (r.price>=priceMin && r.price<=priceMax));
    const dir = sortDir;
    set = [...set].sort((a,b) => {
      let av,bv;
      if (sortKey==="tier"){ av=TIER_ORDER[a.tier]; bv=TIER_ORDER[b.tier]; if(av===bv){av=a.price;bv=b.price;} }
      else if (sortKey==="vscore"){ av=a.vscore; bv=b.vscore; if(av===bv){av=a.price;bv=b.price;} }
      else { av=a.price; bv=b.price; }
      return av<bv ? -dir : av>bv ? dir : 0;
    });
    return set;
  }, [tier, topo, count, size, signal, cset, camp, sub, samp, priceMin, priceMax, sortKey, sortDir]);

  // ---- the fill mechanic: measure region, render exactly the rows that fit ----
  const regionRef = useRef(null);
  const headRef = useRef(null);
  const [rpp, setRpp] = useState(1);
  const [rowH, setRowH] = useState(MIN_ROW);

  const recompute = useCallback(() => {
    const region = regionRef.current, head = headRef.current;
    if (!region || !head) return;
    const avail = region.clientHeight - head.offsetHeight;
    if (avail <= 0) return;
    const n = Math.max(1, Math.min(10, Math.floor(avail / MIN_ROW)));  // at most 10 rows per page
    setRpp(n);
    setRowH(avail / n);                 // fill: last row meets the bottom edge
  }, []);

  useLayoutEffect(() => { recompute(); }, [recompute]);

  // Horizontal column scrolling is driven programmatically (the region is overflow-x
  // hidden so no native full-width bar runs under the fixed columns). Wheel/trackpad
  // and touch translate into scrollLeft; the custom HScrollbar drives it too.
  useEffect(() => {
    const el = regionRef.current; if (!el) return;
    const onWheel = (e) => {
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (dx !== 0) {
        const before = el.scrollLeft;
        el.scrollLeft = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, el.scrollLeft + dx));
        if (el.scrollLeft !== before) { e.preventDefault(); el.dispatchEvent(new Event("scroll")); }
      }
    };
    let tx = 0, ty = 0, lockH = null;
    const onTS = (e) => { const t = e.touches[0]; tx = t.clientX; ty = t.clientY; lockH = null; };
    const onTM = (e) => {
      const t = e.touches[0], dx = t.clientX - tx, dy = t.clientY - ty;
      if (lockH === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) lockH = Math.abs(dx) > Math.abs(dy);
      if (lockH) {
        el.scrollLeft = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, el.scrollLeft - dx));
        tx = t.clientX; ty = t.clientY; e.preventDefault(); el.dispatchEvent(new Event("scroll"));
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTS, { passive: true });
    el.addEventListener("touchmove", onTM, { passive: false });
    return () => { el.removeEventListener("wheel", onWheel); el.removeEventListener("touchstart", onTS); el.removeEventListener("touchmove", onTM); };
  }, []);
  useEffect(() => {
    const el = footerRef.current; if (!el) return;
    // budget after Prev + Next + counter + gaps/padding (~380px); ~44px per button.
    // Need room for at least 2 numbers, else hide them so controls never overlap.
    const measure = () => {
      const raw = Math.floor((el.clientWidth - 380) / 44);
      setMaxBtns(raw >= 2 ? Math.min(10, raw) : 0);
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const region = regionRef.current; if (!region) return;
    const ro = new ResizeObserver(recompute);
    ro.observe(region);
    requestAnimationFrame(recompute);
    const t1 = setTimeout(recompute, 150), t2 = setTimeout(recompute, 500), t3 = setTimeout(recompute, 1200);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(recompute);
    window.addEventListener("orientationchange", recompute);
    return () => { ro.disconnect(); clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); window.removeEventListener("orientationchange", recompute); };
  }, [recompute]);

  const pages = Math.max(1, Math.ceil(rows.length / rpp));
  useEffect(() => { if (page > pages-1) setPage(pages-1); }, [pages, page]);
  const start = page * rpp;
  const pageRows = rows.slice(start, start + rpp);
  const bodyRows = MODE === "scroll" ? rows.slice(0, visible) : pageRows;

  // scroll mode: reset the lazy window when the result set changes, and grow it
  // as the bottom sentinel scrolls into view (infinite scroll).
  useEffect(() => { setVisible(40); }, [rows]);
  useEffect(() => {
    if (MODE !== "scroll") return;
    const root = regionRef.current;
    if (!root) return;
    const grow = () => setVisible(v => Math.min(rows.length, v + 40));
    const onScroll = () => {
      if (root.scrollTop + root.clientHeight >= root.scrollHeight - 400) grow();
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    // also top up if the first batch doesn't fill the region
    const check = () => { if (root.scrollHeight <= root.clientHeight + 4) grow(); };
    const t = setTimeout(check, 200);
    const el = sentinelRef.current;
    let io;
    if (el) { io = new IntersectionObserver(es => { if (es[0].isIntersecting) grow(); }, { root, rootMargin: "400px" }); io.observe(el); }
    return () => { root.removeEventListener("scroll", onScroll); clearTimeout(t); if (io) io.disconnect(); };
  }, [rows.length, visible]);

  const resetFilters = () => { setTier("All"); setTopo("All"); setCount("All"); setSize("All"); setSignal("NCSW Pick"); setCset("NCSW Pick"); setCamp("NCSW Pick"); setSub("NCSW Pick"); setSamp("NCSW Pick"); setPriceMin(PMIN); setPriceMax(PMAX); setSortKey("price"); setSortDir(1); setPage(0); setVisible(40); };
  const onFilter = (fn) => (v) => { fn(v); setPage(0); };
  const activeCount = [tier,topo,count,size].filter(x=>x!=="All").length
    + [signal,cset,camp,sub,samp].filter(x=>x!=="NCSW Pick").length
    + ((priceMin>PMIN||priceMax<PMAX)?1:0);

  // up to `n` page-number buttons (n driven by available width, capped at 10),
  // always including first + last, with gaps marked for ellipsis.
  const pageWindow = (cur, total, n) => {
    if (n < 1) return [];                 // too narrow: hide the number buttons entirely
    n = Math.max(1, Math.min(10, n));
    if (total <= n) return Array.from({length: total}, (_, k) => k);
    const set = new Set([0, total-1, cur]);
    let lo = cur-1, hi = cur+1;
    while (set.size < n) {
      if (lo >= 0) { set.add(lo); lo--; }
      if (set.size < n && hi < total) { set.add(hi); hi++; }
      if (lo < 0 && hi >= total) break;
    }
    const arr = [...set].filter(p => p>=0 && p<total).sort((a,b)=>a-b);
    const out = [];
    for (let i=0;i<arr.length;i++){ if (i>0 && arr[i]-arr[i-1]>1) out.push("gap"+i); out.push(arr[i]); }
    return out;
  };

  const stickyBg = (zebra) => zebra ? "#fafbfc" : "#ffffff";

  return (
    <div className="pkgtable font-text text-ink flex flex-col bg-white overflow-hidden"
         style={ EMBED ? { height:"100%" } : { height:"100svh", maxHeight:"100dvh" }}>

      {/* ============ TOP CHROME ============ */}
      <header className="flex-none px-[var(--gx)] pt-3 pb-3 border-b border-line">
        <div className={"flex items-center gap-2 " + (EMBED ? "" : "mt-1.5")}>
          {[
            { label:"Year",  value: vsel.year ? String(vsel.year) : "", opts: vyears.map(String), disabled: false,         onChange: v => setVsel({ year:Number(v), make:"",       model:"",        trim:"" }) },
            { label:"Make",  value: vsel.make,                          opts: vmakes,              disabled: !vsel.year,  onChange: v => setVsel({ year:vsel.year,  make:v,         model:"",        trim:"" }) },
            { label:"Model", value: vsel.model,                         opts: vmodels,             disabled: !vsel.make,  onChange: v => setVsel({ year:vsel.year,  make:vsel.make, model:v,         trim:"" }) },
            { label:"Trim",  value: vsel.trim,                          opts: vtrims,              disabled: !vsel.model, onChange: v => setVsel({ year:vsel.year,  make:vsel.make, model:vsel.model, trim:v }) },
          ].map(({label, value, opts, disabled, onChange}) => (
            <div key={label} className={"relative flex flex-1 items-center justify-between gap-2 rounded-lg border border-lineS bg-white px-3 py-2 select-none min-w-0 " + (disabled ? "opacity-35 pointer-events-none" : "cursor-pointer")}>
              <span className="flex items-center gap-1.5 min-w-0">
                <span className="mono text-[10.5px] font-medium tracking-[0.07em] uppercase text-ink3 flex-none">{label}</span>
                {value && <span className="mono text-[11px] font-semibold text-ink truncate min-w-0">{value}</span>}
              </span>
              <Chevron dir="down" className="text-ink3 flex-none" />
              <select className="absolute inset-0 opacity-0 w-full cursor-pointer" style={{fontSize:"16px"}}
                value={value || ""} disabled={disabled} onChange={e => onChange(e.target.value)}>
                <option value="" disabled>Select {label}</option>
                {opts.map(o => <option key={String(o)} value={String(o)}>{o}</option>)}
              </select>
            </div>
          ))}
          <div className="flex-none w-3"></div>
          <button onClick={() => setSheet(true)}
            className="flex-none inline-flex items-center gap-2 rounded-lg border border-lineS bg-white px-3.5 py-2 active:bg-hov">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className="text-ink2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="7" y1="12" x2="17" y2="12"/><line x1="10" y1="18" x2="14" y2="18"/></svg>
            <span className="mono text-[11.5px] font-medium tracking-wide uppercase text-ink">Sort &amp; Filter</span>
            {activeCount>0 && <span className="mono text-[10px] font-semibold text-white bg-accent rounded-full min-w-[16px] h-[16px] px-1 inline-flex items-center justify-center tnum">{activeCount}</span>}
          </button>
        </div>
      </header>

      {/* ============ TABLE REGION ============ */}
      <style>{`
        .ptrow { cursor: pointer; }
        .ptrow td { transition: background-color .12s ease-out; }
        .ptrow:hover td  { background: #f3f6fb !important; }
        .ptrow:active td { background: #e9f0fa !important; }
        .ptrow:focus-within { outline: 2px solid #0576cc; outline-offset: -2px; }
        .ptrow:focus-within td { background: #f3f6fb !important; }
        .ptrow-link { color: inherit; text-decoration: none; }
        .ptrow-link:focus { outline: none; } /* the row outline carries focus */
        @media (prefers-reduced-motion: reduce) { .ptrow td { transition: none; } }
      `}</style>
      <div className={"relative " + (MODE === "scroll" ? "" : "flex-1 min-h-0")}>
        <div ref={regionRef}
          className={"xscroll noxbar px-[var(--gx)] overflow-x-hidden " + (MODE === "scroll" ? "relative overflow-y-auto" : "absolute inset-0 overflow-y-hidden")}
          style={MODE === "scroll" ? { height: (39 + 10 * 52) + "px" } : undefined}>
          <table className="border-separate border-spacing-0" style={{ tableLayout:"fixed", width:"max-content" }}>
            <colgroup>{COLS.map(c => <col key={c.key} style={{ width:c.w }} />)}</colgroup>

            <thead ref={headRef}>
              <tr>
                {COLS.map((c, ci) => {
                  const sortable = !!c.sort;
                  const sty = stickyStyle(ci, false);
                  const sticky = c.stickyLeft || c.stickyRight;
                  return (
                    <th key={c.key}
                      onClick={sortable ? () => { sortKey===c.sort ? setSortDir(d=>-d) : (setSortKey(c.sort), setSortDir(1)); } : undefined}
                      className={"mono text-[11px] font-medium tracking-[0.04em] uppercase text-ink3 bg-white border-b border-lineS whitespace-nowrap select-none px-[14px] h-[38px] " +
                        (c.align==="right" ? "text-right " : c.align==="center" ? "text-center " : "text-left ") + (sortable ? "cursor-pointer " : "")}
                      style={{ ...sty, position:"sticky", top:0, zIndex: sticky?30:20, background:"#fff" }}>
                      <span className={"inline-flex items-center gap-1 align-middle " + (c.align==="right"?"justify-end":"")}>
                        {c.label}
                        {sortable && sortKey===c.sort &&
                          <span className="text-accent"><Chevron dir={sortDir===1?"down":"up"} /></span>}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {bodyRows.map((r, ri) => {
                const zi = MODE === "scroll" ? ri : (start + ri);
                const zebra = zi % 2 === 1;
                const href = pkgHref(r);
                return (
                  <tr key={r.id} className="ptrow"
                    style={{ height: MODE === "scroll" ? 52 : rowH, background: zebra ? "#fafbfc" : "#fff" }}
                    onClick={(e) => rowNav(e, href)}
                    onAuxClick={(e) => { if (e.button === 1) window.open(href, "_blank", "noopener"); }}>
                    {COLS.map((c, ci) => (
                      <td key={c.key}
                        className={"px-[14px] border-b border-line align-middle " + (c.align==="right"?"text-right ":c.align==="center"?"text-center ":"")}
                        style={stickyStyle(ci, zebra)}>
                        {c.render(r, href)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {MODE === "scroll" && <div ref={sentinelRef} style={{ height: 1 }}></div>}
        </div>
        <HScrollbar scrollRef={regionRef} leftInset={LEFT_FIXED_W} rightInset={RIGHT_FIXED_W + 10} />
      </div>

      {/* ============ PAGINATION (pinned bottom) — page mode only ============ */}
      {MODE !== "scroll" && (
      <footer ref={footerRef} className="flex-none flex items-center justify-between gap-3 px-[var(--gx)] py-3 border-t border-line bg-white"
              style={{ paddingBottom:"calc(env(safe-area-inset-bottom, 0px) + 12px)" }}>
        {/* left: Prev + direct page-nav buttons */}
        <div className="flex items-center gap-1.5 min-w-0">
          <button disabled={page===0} onClick={() => setPage(p => Math.max(0, p-1))}
            className="flex-none inline-flex items-center gap-1.5 rounded-lg border border-lineS px-3.5 py-2 disabled:opacity-35 disabled:pointer-events-none active:bg-hov">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-ink"><polyline points="15 18 9 12 15 6"/></svg>
            <span className="mono text-[11.5px] font-medium uppercase tracking-wide text-ink">Prev</span>
          </button>
          {pageWindow(page, pages, maxBtns).map((p) =>
            typeof p === "string"
              ? <span key={p} className="mono text-[12px] text-ink3 px-0.5 tnum flex-none">…</span>
              : <button key={p} onClick={() => setPage(p)} aria-current={p===page}
                  className={"mono tnum text-[12.5px] rounded-lg border min-w-[34px] h-[34px] px-1.5 flex-none inline-flex items-center justify-center transition-colors " +
                    (p===page ? "bg-accentSoft text-accent border-accent font-semibold" : "text-ink2 border-lineS active:bg-hov")}>
                  {p+1}
                </button>
          )}
        </div>
        {/* right: Next + page counter (flush right) */}
        <div className="flex-none flex items-center gap-3">
          <button disabled={page>=pages-1} onClick={() => setPage(p => Math.min(pages-1, p+1))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-lineS px-3.5 py-2 disabled:opacity-35 disabled:pointer-events-none active:bg-hov">
            <span className="mono text-[11.5px] font-medium uppercase tracking-wide text-ink">Next</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-ink"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
          <div className="mono text-[12px] tracking-wide text-ink2 tnum whitespace-nowrap">Page <span className="text-ink font-semibold">{page+1}</span> <span className="text-ink3">/ {pages}</span></div>
        </div>
      </footer>
      )}

      {/* ============ FILTER + SORT BOTTOM SHEET ============ */}
      {sheet && ReactDOM.createPortal((
      <div className="pkgtable font-text fixed inset-0 z-[200]">
        <div onClick={closeSheet}
          className={"sheet-scrim-in absolute inset-0 bg-[rgba(16,24,29,0.42)]" + (closing ? " closing" : "")}></div>
        <div className={"sheet-tx absolute inset-0 bg-white flex flex-col" + (closing ? " closing" : "")}
          style={{ boxShadow:"0 -8px 40px rgba(16,24,40,.18)" }}>
          {/* header — entire bar is the close surface */}
          <div className="flex-none px-[var(--mx)] cursor-pointer" onClick={closeSheet} role="button" aria-label="Close">
            <div className="flex items-center justify-between h-[56px] border-b border-line">
              <span className="mono text-[11px] font-semibold tracking-[0.12em] uppercase text-ink">Sort &amp; Filter</span>
              <span className="inline-flex items-center justify-center text-ink">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>
              </span>
            </div>
          </div>
          {/* body — full-width scroll (scrollbar flush right, below header); content padded */}
          <div className="flex-1 min-h-0 overflow-y-auto">
            <div className="px-[var(--mx)] py-4">
            <div className="py-2.5 border-b border-line">
              <div className="mono text-[10.5px] font-medium tracking-[0.07em] uppercase text-ink3 mb-2.5">Price range</div>
              <RangeSlider min={PMIN} max={PMAX} lo={priceMin} hi={priceMax}
                onChange={(a,b)=>{ setPriceMin(a); setPriceMax(b); setPage(0); }} />
            </div>
            <Facet label="Tier" value={tier} opts={["All","Entry","Mid","Upper","Reference","Beyond"]} onPick={onFilter(setTier)} />
            <Facet label="Topology" value={topo} opts={["All","2-way","3-way"]} onPick={onFilter(setTopo)} />
            <Facet label="Input signal" value={signal} opts={["NCSW Pick", ...SIGNALS]} pick="NCSW Pick" onPick={onFilter(setSignal)} />
            <Facet label="Component set" value={cset} opts={["NCSW Pick", ...FRONTS]} pick="NCSW Pick" onPick={onFilter(setCset)} />
            <Facet label="Component amp" value={camp} opts={["NCSW Pick", ...COMPAMPS]} pick="NCSW Pick" onPick={onFilter(setCamp)} />
            <Facet label="Subwoofer" value={sub} opts={["NCSW Pick", ...SUBOPTS]} pick="NCSW Pick" onPick={onFilter(setSub)} />
            <Facet label="Sub amp" value={samp} opts={["NCSW Pick", ...SUBAMPS]} pick="NCSW Pick" onPick={onFilter(setSamp)} />
            <Facet label="Sub count" value={count} opts={["All","Single","Dual"]} onPick={onFilter(setCount)} />
            <Facet label="Sub size" value={size} opts={["All",'10"','12"','15"','18"']} onPick={onFilter(setSize)} />
            <Facet label="Sort by" value={sortKey==="price"?(sortDir===1?"Price: low to high":"Price: high to low"):"Tier"}
              opts={["Price: low to high","Price: high to low","Tier"]}
              onPick={v => { if(v==="Tier"){setSortKey("tier");setSortDir(1);} else {setSortKey("price");setSortDir(v.includes("low to high")?1:-1);} setPage(0); }} />
            </div>
          </div>
          {/* footer — rule spans full modal width; content padded ~1in */}
          {/* footer — rule at content width; content padded ~1in */}
          <div className="flex-none px-[var(--mx)]">
            <div className="py-3 border-t border-line flex items-center justify-end gap-2">
              <button onClick={resetFilters}
                className="mono text-[12px] font-medium uppercase tracking-wide text-ink bg-white border border-lineS rounded-lg px-5 py-2.5 transition-colors duration-200 hover:border-ink3 hover:bg-white active:border-ink3 active:bg-hov focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/15 focus-visible:border-accent cursor-pointer">Reset</button>
              <button onClick={closeSheet}
                className="mono text-[12px] font-medium uppercase tracking-wide text-white bg-accent border border-accent rounded-lg px-5 py-2.5 transition-colors duration-200 hover:bg-[#0569b7] hover:border-[#0569b7] active:bg-[#045fa6] active:border-[#045fa6] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/20 focus-visible:border-accent cursor-pointer">Show packages</button>
            </div>
          </div>
        </div>
      </div>
      ), document.body)}
    </div>
  );
}

function RangeSlider({ min, max, lo, hi, onChange }) {
  const money = v => "$" + (+v).toLocaleString("en-US");
  const pct = v => ((v - min) / (max - min)) * 100;
  return (
    <div className="pt-1">
      <div className="flex justify-between mono text-[13px] font-semibold text-ink tnum mb-3.5">
        <span>{money(lo)}</span>
        <span>{hi >= max ? money(hi) + "+" : money(hi)}</span>
      </div>
      <div className="relative h-4">
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[3px] rounded-full bg-lineS"></div>
        <div className="absolute top-1/2 -translate-y-1/2 h-[3px] rounded-full bg-accent"
          style={{ left: pct(lo) + "%", right: (100 - pct(hi)) + "%" }}></div>
        <input type="range" className="rng absolute inset-0 w-full" min={min} max={max} step="10" value={lo}
          onChange={e => onChange(Math.min(+e.target.value, hi - 10), hi)} aria-label="Minimum price" />
        <input type="range" className="rng absolute inset-0 w-full" min={min} max={max} step="10" value={hi}
          onChange={e => onChange(lo, Math.max(+e.target.value, lo + 10))} aria-label="Maximum price" />
      </div>
      <div className="relative mt-2 h-4">
        {[0,0.25,0.5,0.75,1].map((t,i,arr) => {
          const v = Math.round((min + t*(max-min)) / 100) * 100;
          const isFirst = i===0, isLast = i===arr.length-1;
          // first label hugs the left edge, last hugs the right edge, middle centered
          const xt = isFirst ? "translateX(0)" : isLast ? "translateX(-100%)" : "translateX(-50%)";
          const align = isFirst ? "items-start" : isLast ? "items-end" : "items-center";
          return (
            <div key={i} className={"absolute flex flex-col " + align}
              style={{ left: (t*100) + "%", transform: xt }}>
              <div className="w-px h-1.5 bg-lineS mb-1"></div>
              <span className="mono text-[10px] text-ink3 tnum whitespace-nowrap">{"$" + (v/1000).toFixed(v%1000?1:0) + "k"}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Facet({ label, value, opts, onPick, pick }) {
  return (
    <div className="py-2.5 border-b border-line last:border-0">
      <div className="mono text-[10.5px] font-medium tracking-[0.07em] uppercase text-ink3 mb-2.5">{label}</div>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {opts.map(o => {
          const on = o===value;
          const isPick = pick && o===pick;
          return (
            <button key={o} onClick={() => onPick(o)}
              type="button" role="radio" aria-checked={on}
              className={"font-text text-[13.5px] rounded-full px-3.5 py-1.5 border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/15 disabled:opacity-40 disabled:pointer-events-none " +
                (on ? "bg-accentSoft text-accent border-accent font-semibold hover:bg-accentSoft active:bg-[#d8eaf9] focus-visible:border-accent"
                    : (isPick ? "bg-white text-accent border-lineS font-medium hover:border-accent hover:bg-accentSoft/45 active:bg-accentSoft focus-visible:border-accent"
                              : "bg-white text-ink2 border-lineS hover:text-ink hover:border-ink3 hover:bg-zebra active:bg-hov focus-visible:border-accent"))}>
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}

window.PackagesTable = PackagesTableMobile;
})();
