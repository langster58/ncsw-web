// NCSW homepage — interactive "what every package contains" chain graphic.
// Ported from uploads/ncsw-chain-graphic.html into a React component; placed
// directly after the section-intro paragraph. Click a node to open its detail.
const CHAIN_NODES = [
  { num: "01", label: "Source", icon: (
    <svg viewBox="0 0 24 24"><rect x="6.5" y="2.5" width="11" height="19" rx="2.2"/><line x1="10.5" y1="18.4" x2="13.5" y2="18.4"/></svg>) },
  { num: "02", label: "Signal", icon: (
    <svg viewBox="0 0 24 24"><path d="M2 16 C6 16 6 7 10 7 C14 7 14 13 18 13 L22 13"/><line x1="2" y1="20" x2="22" y2="20" strokeWidth="1.1" opacity=".35"/></svg>) },
  { num: "03", label: "Front stage", icon: (
    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="4.4" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="19.6" r="1" fill="currentColor" stroke="none"/><circle cx="4.4" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="19.6" cy="12" r="1" fill="currentColor" stroke="none"/></svg>) },
  { num: "04", label: "Amplification", icon: (
    <svg viewBox="0 0 24 24"><path d="M4 5 L4 19 L19 12 Z"/><line x1="19" y1="9.5" x2="19" y2="14.5"/><line x1="21.5" y1="11" x2="21.5" y2="13"/></svg>) },
  { num: "05", label: "Subwoofer", icon: (
    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="1"/></svg>) },
  { num: "06", label: "Enclosure", icon: (
    <svg viewBox="0 0 24 24"><path d="M3 7.5 L12 3 L21 7.5 L21 17 L12 21.5 L3 17 Z"/><path d="M3 7.5 L12 12 L21 7.5" strokeWidth="1.1" opacity=".5"/><line x1="12" y1="12" x2="12" y2="21.5" strokeWidth="1.1" opacity=".5"/></svg>) },
];

const CHAIN_DETAILS = [
  ["01", "Source",
   "Everyone already carries a bit-perfect digital source: their phone. Yet the car-audio industry sells stacks of hardware to keep the factory head unit in charge of an upgraded system, solving a problem the phone already solved. We skip all of it. A late-model Samsung passes hands-free calls over USB, so the phone itself becomes the head unit, feeding the system a digital signal no purpose-built source improves on. The only hardware required, if you don't already own it, is a Samsung Galaxy A53 5G: 128GB, unlocked and renewed, about $127."],
  ["02", "Signal",
   "A package puts several new drivers in the car, and they become one system only once they're blended and tuned to the cabin. That's the processor's job: it sets the crossovers between drivers (Hz), time-aligns them to your seat (ms), and shapes the response to a target curve (dB). It's the single biggest audible gain in a system, so every package includes it. The entry Zapco runs the same pro software as its costlier siblings, tuned by hand; the Helix MINI adds automatic tuning and a save-and-load tune library: automation, not a better result."],
  ["03", "Front stage",
   "The front stage is the tweeters, door drivers, and front sub that put the music ahead of you. The hard part is blending door drivers with a high-output subwoofer: almost no affordable 6.5-inch driver has the excursion (Xmax) to play low and loud enough to keep up. So we add a front sub, letting the door drivers start at 150 Hz instead of reaching down to 70. That frees us to use better, affordable midbass, and keeps heavy low-bass energy out of the doors, where it only makes them rattle. The result is a matched three-way that plays as one."],
  ["04", "Amplification",
   "Mobile amplifier technology has progressed to the point where the price per watt of power that is not audibly different from amplifier to amplifier is more affordable than ever. The Fosi Audio CA30 is the prime example. Measuring 7.3\" x 3.9\" x 1.7\" and priced at $130, it uses the Infineon IR4322 chip with high-quality JRC/ST op-amps: THD+N \u2264 0.008%, SNR \u2265 100dB, and an ultra-low noise floor \u2264 200\u03bcV. At those specs it delivers 100 watts x 4, about $0.33 per watt. Amplifiers are now affordable, easy to install, 80% efficient, and clean."],
  ["05", "Subwoofer",
   "The sub-stage is what makes music an experience both felt and heard, and we evaluate every subwoofer against that job. We score it on how much air it can move (cone area Sd \u00d7 excursion Xmax), how cleanly its motor controls that movement (motor force BL against moving mass Mms), how low it reaches (resonance Fs), and what it costs installed. We combine them into a balanced score, so a driver cannot win on one number while giving up another. That ranking is the value frontier shown further down the page."],
  ["06", "Enclosure",
   "The enclosure does two jobs: it holds the driver, and it shapes the sound that driver makes. A box is not a container, it is a component. We compute it, we don't copy it off a spec sheet. From the driver's parameters, compliance (Vas), damping (Qts), and resonance (Fs), we calculate the internal volume (Vb) and cutoff (F3). Then we account for your car: a cabin reinforces bass by an amount set by its size (cabin gain), so we use your vehicle's interior volume, from EPA data, to predict how it will play, then fabricate the box to fit."],
];

function ChainGraphic({ active: activeProp, onActive }) {
  const controlled = typeof activeProp === "number" && typeof onActive === "function";
  const [activeState, setActiveState] = React.useState(null);
  const active = controlled ? activeProp : activeState;
  const setActive = controlled ? onActive : setActiveState;
  return (
    <div className="chainband">
      <div className="flow">
        {CHAIN_NODES.map((n, i) => (
          <button key={n.num} className={"gnode" + (active === i ? " on" : "")}
            onClick={() => setActive(i)} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}>
            <span className="num">{n.num}</span>
            <span className="tile">{n.icon}</span>
            <span className="glabel">{n.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

Object.assign(window, { ChainGraphic });
