// North Coast Soundworks — homepage data (representative, not the live DB).
// Vehicle list powers the live YMMT cascade; NCSW_BUILDS is the engineered
// package set (4 tiers × 2 topologies). Front stage is constant; the subwoofer
// is the tier anchor. Mirrors the build-planner UI kit's data model.

window.NCSW_VEHICLES = [
  { id: "rx", year: 2023, make: "Lexus", model: "RX", trim: "F Sport", img: R("carRx","cars/Lexus_RX.jpg"),
    body: "Mid-size luxury SUV", seats: 5, factory: "Mark Levinson 21-speaker", note: "Premium amplified",
    overview: {
      whatItIs: "The Lexus RX is the brand's mid-size luxury SUV and its best-selling model worldwide. The F Sport trim ships with the Mark Levinson 21-speaker system — a premium amplified factory setup with active equalization baked into the head unit.",
      cabin: "The RX has a deep, well-sealed cargo well behind the rear seats and a flat load floor — room for a vehicle-specific sealed enclosure with a single 12″ driver without intruding on usable space. The amplified factory rears keep the staging coherent.",
      headUnit: "The Mark Levinson head unit applies its own EQ curve, so the factory signal needs correction before it's usable as a clean source. We tap high-level, flatten the curve with the DSP, and leave every screen and chime untouched.",
      disclosure: "Lexus safety chimes and the parking-assist tones route through a dedicated dash speaker, fully independent of the audio system — they are never affected by the install.",
    } },
  { id: "f150", year: 2019, make: "Ford", model: "F-150", trim: "XLT SuperCrew", img: "",
    body: "Fullsize crew-cab truck", seats: 5, factory: "SYNC 3 · Sony analog", note: "Head unit replaceable · full-range signal",
    overview: {
      whatItIs: "The Ford F-Series is a series of light-duty trucks manufactured by Ford since 1948 — positioned between the Ranger and Super Duty. The most popular version is the F-150 pickup. Alongside it, the F-Series includes the Super Duty range (F-250 through F-450).",
      cabin: "Fullsize crew-cab trucks are the most install-friendly trucks — 10–14 inches of behind-seat depth, a flat rear floor, and lift-up rear seats on most models. Vehicle-specific ported enclosures with dual 10″ or 12″ drivers fit cleanly under or behind the rear seat.",
      headUnit: "SYNC 3 is the most common Ford on the road today — a clean install profile. Your phone becomes the source; the factory radio stays bolted in. Sony trims are a clean analog tap, so the entry DSP is viable.",
      disclosure: "Your Ford's warning chimes get moved to the dashboard's own speaker as part of the install — completely independent of your music. Parking sensors have their own dedicated buzzer and are unaffected.",
    } },
  { id: "nautilus", year: 2019, make: "Lincoln", model: "Nautilus", trim: "Reserve", img: R("carNautilus","cars/Lincoln_Nautilus.jpg"),
    body: "Mid-size luxury SUV", seats: 5, factory: "Revel 13-speaker", note: "Premium amplified" },
  { id: "aviator", year: 2021, make: "Lincoln", model: "Aviator", trim: "Black Label", img: R("carAviator","cars/Lincoln_Aviator.jpg"),
    body: "Three-row luxury SUV", seats: 7, factory: "Revel Ultima 28-speaker", note: "Premium amplified" },
  { id: "es", year: 2021, make: "Lexus", model: "ES", trim: "350", img: R("carEs","cars/Lexus_ES.jpg"),
    body: "Executive sedan", seats: 5, factory: "10-speaker base", note: "Non-amplified" },
  { id: "rs6", year: 2021, make: "Audi", model: "RS 6 Avant", trim: "quattro", img: R("carRs6","cars/Audi_RS_6.jpg"),
    body: "Performance wagon", seats: 5, factory: "B&O 3D 16-speaker", note: "Premium amplified" },
  { id: "ttrs", year: 2018, make: "Audi", model: "TT RS", trim: "Coupe", img: R("carTtrs","cars/Audi_TT_RS.jpg"),
    body: "Sport coupe", seats: 4, factory: "B&O 12-speaker", note: "Tight cabin" },
  { id: "explorer", year: 2024, make: "Ford", model: "Explorer EV", trim: "Premium", img: R("carExplorer","cars/Ford_Explorer_EV.jpg"),
    body: "Compact electric SUV", seats: 5, factory: "B&O 10-speaker", note: "EV — low noise floor" },
  { id: "freelander", year: 2014, make: "Land Rover", model: "Freelander 2", trim: "Dynamic", img: R("carFreelander","cars/Land_Rover_Freelander.jpg"),
    body: "Compact SUV", seats: 5, factory: "Meridian 17-speaker", note: "Premium amplified" },
];

// Factory-signal routing flag (gates the DSP options the page can offer):
//  full-range      → manual-tune DSP (Zapco HB46, $250) is viable
//  needs-correction→ premium factory EQ; Helix MINI ($599) required to flatten it first
window.NCSW_VEHICLES.forEach(function (v) {
  v.signal = (v.id === "f150" || v.id === "es") ? "full-range" : "needs-correction";
  v.headUnitReplaceable = true;
});

window.NCSW_FRONT_STAGE = "Stevens + SEAS MB6";

// Engineered package catalog (representative). The real DB holds ~1M rows; this
// is a ~40-row slice for one vehicle. Four canonical NCSW picks (stable ids +
// prices, one per tier) lead; the rest are generated variants for the table.
(function () {
  function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  var rand = mulberry32(815);
  var SUBS = [
    { brand: "Crescendo", base: "Crescendo Forte v2", sizes: [10, 12] },
    { brand: "Crescendo", base: "Crescendo PWX",       sizes: [12, 15] },
    { brand: "Sundown",   base: "Sundown SA Classic",  sizes: [10, 12] },
    { brand: "Sundown",   base: "Sundown SD-4",        sizes: [10, 12] },
    { brand: "Sundown",   base: "Sundown ZV6",         sizes: [12, 15] },
    { brand: "Fi",        base: "Fi Car Audio HC",     sizes: [12, 15] },
    { brand: "Fi",        base: "Fi BTL N2",           sizes: [15, 18] },
  ];
  var DSPS = [
    { dsp: "Zapco HB46",        dspMode: "Manual tune", dspPrice: 250 },
    { dsp: "Helix MINI",        dspMode: "Auto-EQ",     dspPrice: 599 },
    { dsp: "Helix DSP.3",       dspMode: "Auto-EQ",     dspPrice: 749 },
    { dsp: "Helix Amplify 206", dspMode: "DSP amp",     dspPrice: 899 },
  ];
  var ENC = ["Fab. sealed", "Fab. ported", "Stealth", "Integrated"];
  var tierBase = { Entry: 1290, Mid: 1690, Upper: 2390, Reference: 3690 };
  var tiers = ["Entry", "Mid", "Upper", "Reference"];
  var money = function (n) { return Math.round(n / 10) * 10; };

  var builds = [
    { id: "entry-2way-fs", tier: "Entry", topo: "2-way + front sub", price: 1690, sub: "Crescendo Forte v2 12", size: 12, brand: "Crescendo", frontSub: "Stevens MB-8", dsp: "Helix MINI",        dspMode: "Auto-EQ", dspPrice: 599, enclosure: "Fab. sealed", subCount: 1, pick: true },
    { id: "mid-2way-fs",   tier: "Mid",   topo: "2-way + front sub", price: 1990, sub: "Sundown SA Classic 12", size: 12, brand: "Sundown",   frontSub: "Stevens MB-8", dsp: "Helix MINI",        dspMode: "Auto-EQ", dspPrice: 599, enclosure: "Fab. sealed", subCount: 1, pick: true },
    { id: "upper-2way-fs", tier: "Upper", topo: "2-way + front sub", price: 2790, sub: "Fi Car Audio HC-12",   size: 12, brand: "Fi",        frontSub: "Stevens MB-8", dsp: "Helix MINI",        dspMode: "Auto-EQ", dspPrice: 599, enclosure: "Fab. ported", subCount: 1, pick: true },
    { id: "ref-2way-fs",   tier: "Reference", topo: "2-way + front sub", price: 4490, sub: "Sundown ZV6-12",  size: 12, brand: "Sundown",   frontSub: "Stevens MB-8", dsp: "Helix Amplify 206", dspMode: "DSP amp", dspPrice: 899, enclosure: "Fab. ported", subCount: 1, pick: true },
  ];
  var n = 0;
  while (builds.length < 40) {
    var t = tiers[n % 4];
    var s = SUBS[Math.floor(rand() * SUBS.length)];
    var size = s.sizes[Math.floor(rand() * s.sizes.length)];
    var count = rand() < 0.66 ? 1 : (rand() < 0.7 ? 2 : 3);
    var topo = rand() < 0.5 ? "2-way" : "2-way + front sub";
    var d = DSPS[Math.floor(rand() * DSPS.length)];
    var price = money(tierBase[t] + (size - 10) * 70 + (count - 1) * 430 + (topo.indexOf("front") >= 0 ? 300 : 0) + d.dspPrice * 0.45 + rand() * 220);
    builds.push({
      id: t.toLowerCase() + "-v" + n, tier: t, topo: topo, price: price,
      sub: s.base + " " + size, size: size, brand: s.brand,
      frontSub: topo.indexOf("front") >= 0 ? "Stevens MB-8" : null,
      dsp: d.dsp, dspMode: d.dspMode, dspPrice: d.dspPrice,
      enclosure: ENC[Math.floor(rand() * ENC.length)], subCount: count, pick: false,
    });
    n++;
  }
  window.NCSW_BUILDS = builds;
})();

// ~30 driver points for the mini value-frontier figure in the editorial card.
(function () {
  function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  var rand = mulberry32(20260531);
  var anchors = [[150,23.3],[185,29.8],[300,36.1],[460,43.1],[545,50.9],[700,51.3],[1000,51.8],[1150,53.2],[1300,56.2]];
  function frontierAt(p){ for (var i=0;i<anchors.length-1;i++){ var a=anchors[i],b=anchors[i+1]; if(p>=a[0]&&p<=b[0]){var t=(p-a[0])/(b[0]-a[0]);return a[1]+t*(b[1]-a[1]);}} return p<anchors[0][0]?anchors[0][1]:anchors[anchors.length-1][1]; }
  var pts=[];
  anchors.forEach(function(a,i){ pts.push({ id:"F"+i, price:Math.round(a[0]), impact:+a[1].toFixed(1), frontier:true }); });
  for (var i=0;i<22;i++){ var p=Math.round(170+rand()*1180); var ceil=frontierAt(p); var gap=4+rand()*15; var im=+(ceil-gap).toFixed(1); if(im<20) im=+(20+rand()*4).toFixed(1); pts.push({ id:"D"+i, price:p, impact:im, frontier:false }); }
  window.NCSW_MINI_DRIVERS = pts;
})();
