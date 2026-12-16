const SUBWOOFER_SECTIONS = [
  {
    label: "Clean limit",
    heading: "Maximum volume is measured, not guessed.",
    lead: [
      "In older car-audio systems, maximum volume was often discovered by failure. The volume knob kept moving until something in the system became the limit: the amplifier clipped, the subwoofer left its clean travel, the electrical system sagged, or the car itself started adding noise. A careful installer could reduce the risk, but the usable limit still lived somewhere the listener had to find.",
      "We do not treat full volume that way. A clean system should scale predictably. If the processor asks for 3 dB more bass, the microphone should see about 3 dB more bass. When added signal stops becoming added acoustic output, the substage has reached its practical ceiling. More command is no longer becoming clean playback.",
      "This is the same discipline used in professional sound systems. A stadium system is measured, gain-structured, protected, and operated inside the range where the speakers, amplifiers, and electrical supply can produce clean output repeatedly. We apply that logic inside the car."
    ],
    figure: {
      src: "media/methodology/subwoofers-v2/methodoogy-7.webp",
      alt: "Measurement microphone positioned at the listening seat of a car during system tuning",
      caption: "<b>The installed system is verified in the car.</b> The useful test is not whether the subwoofer can be made louder for a moment. The useful test is whether more signal still becomes more clean acoustic output at the listening position."
    }
  },
  {
    label: "Processor range",
    heading: "What the processor actually sets.",
    lead: [
      "A signal processor gives us several controls that, together, establish maximum volume. Input and output levels set the voltage structure of the system. Crossovers decide which frequencies each driver is asked to play. Equalization shapes the response without demanding unnecessary output where the car or enclosure is already helping. Subsonic filters keep the subwoofer away from frequencies that use travel without adding useful bass.",
      "Together, those settings define the system's operating range. The DSP does not make a weak driver strong, and it does not remove distortion from a bad recording. It makes the design behave in the car: the subwoofer reaches the target curve, blends with the front stage, and stays below the point where added command stops producing added clean output."
    ],
    figure: {
      src: "media/methodology/subwoofers-v2/methods-2.webp",
      alt: "Laptop running DSP tuning software inside a vehicle during audio system calibration",
      caption: "<b>The processor turns the design into behavior.</b> Crossovers, filters, equalization, output levels, and gain structure work together so full volume remains inside the system's clean operating range."
    }
  },
  {
    label: "Scored field",
    heading: "The score is a tool, not the verdict.",
    lead: [
      "Before a driver belongs in a package, we score what physics can score. The driver's cone area, excursion, thermal power handling, sensitivity, required power, and price all matter because they describe capability. They tell us how much clean output the driver can offer, how much amplifier it needs, and where the value curve bends.",
      "That score does not choose the package by itself. It does not hear brand character, judge appearance, guarantee long-term support, or decide what belongs in a specific vehicle. It gives us a qualified field of drivers. From there, we curate.",
      "Some choices are score-led. Some include brand trust, availability, fitment, visual presentation, or the way a driver fits into a price tier. That is not a weakness in the method. It is the point of having a method: the number shows what the driver can do, and the package decision puts that driver into a real system for a real customer."
    ],
    figure: {
      src: "media/methodology/subwoofers-v2/methodology-6.webp",
      alt: "Two subwoofer drivers on a bench beside test equipment",
      caption: "<b>Capability comes before curation.</b> The score narrows the field to drivers with the physical margin to do the job. The final package decision still includes fit, support, alignment, tier, and presentation."
    }
  },
  {
    label: "Driver alignment",
    heading: "Drivers are classified before they are chosen.",
    lead: [
      "A subwoofer is not equally right for every alignment. Some drivers are best suited to sealed enclosures. Some are built for ported alignments. Some can work in both. Very few make sense across sealed, ported, and infinite-baffle applications.",
      "That classification matters because the enclosure is not always chosen for maximum output. It may be chosen because of the vehicle, cargo space, stealth requirements, fabrication type, customer preference, or the way a package is priced. More output can come from more displacement, more amplifier power, more drivers, or a higher tier. A ported box is one tool, not the universal answer.",
      "Once the driver, alignment, and vehicle are chosen, the enclosure is calculated for that installation. Sealed volume, ported volume, tuning, and fitment are set from the driver's T/S parameters and the constraints of the vehicle. The enclosure is part of the system, but the package comes first."
    ],
    figure: {
      src: "media/methodology/subwoofers-v2/methodoogy-9.png",
      alt: "Line drawing of a cargo-area subwoofer enclosure fitted inside a vehicle",
      caption: "<b>Alignment follows the vehicle and the package.</b> The enclosure is calculated for the selected driver and installation, but it is not chosen as a shortcut around the system design."
    }
  },
  {
    label: "Published specs",
    heading: "What specs can prove.",
    lead: [
      "Published T/S parameters do not tell us everything. They do not directly measure distortion, motor linearity, suspension symmetry, or how the driver behaves at every point in its travel. No shop has complete distortion measurements for every driver it might install.",
      "What the specs can prove is still valuable. They let us check whether the published data is internally consistent. They tell us how much air the driver can move, how much heat it is rated to handle, how efficient it is, and what kind of enclosure behavior it is likely to support. They let us avoid asking a driver to do work it was not built to do.",
      "That is why headroom matters. A driver operated comfortably inside its excursion and thermal range is much less likely to create audible distortion of its own. We do not claim that the score is a distortion measurement. We use the score to select drivers with enough physical margin, then verify the installed system by measurement."
    ],
    figure: {
      src: "media/methodology/subwoofers-v2/methodology-3.webp",
      alt: "Cutaway view of a subwoofer motor assembly with labels for the voice coil, pole pieces, gap, and magnet assembly",
      caption: "<b>The score measures the limits specs can support.</b> Motor linearity and distortion require better data than most drivers publish. T/S parameters still let us audit the driver and keep it inside the known mechanical and thermal envelope."
    }
  }
];

const METHODOLOGY_CARDS = [
  {
    key: "source",
    label: "Source",
    href: "Methodology - Source.html",
    image: "media/methodology/source/source-1.webp",
    copy: "In 2023, a Samsung phone became the first to deliver a full bit-perfect signal from streaming platforms like Apple Music and Tidal. The same phones also supported audio routing for voice calls over USB, and voice search and playback control. Today a Samsung phone with a paid Apple Music account is the safest and highest fidelity solution for source for no additional cost."
  },
  {
    key: "signal",
    label: "Signal",
    image: "media/methodology/dsp.webp",
    copy: "In 2024 Zapco introduced a $299 signal processor with a full Windows tuning application, optical input, and aptX HD Bluetooth. Together with bit-perfect streaming and voice call routing over USB, the phone now feeds a modern car's system directly, which lowers the cost of a custom install while raising the quality of playback at every price point."
  },
  {
    key: "front-stage",
    label: "Front stage",
    href: "Methodology - Component Sets.html",
    image: "media/methodology/front-stage.jpeg",
    copy: "Every front stage is built around the mechanical limits of its speakers, so none is asked to play where it strains or distorts. The physics is public. What was never practical was running it across the whole component-set market, so we used artificial intelligence to verify each set's parameters and rank them by clean displacement, Vd = cone area x clean excursion (Sd x Xmax)."
  },
  {
    key: "amplification",
    label: "Amplification",
    image: "media/methodology/amplifiers.jpeg",
    copy: "Correctly installed and matched to the system, an amplifier disappears. A modern Class D amp like the Fosi Audio CA30 is small, efficient, and clean, and the processor corrects anything you could otherwise hear, so amplification stops being about sound and becomes a matter of design, the right amplifier for its limits, sized to the driver, and fed enough current to hold its voltage under load."
  },
  {
    key: "subwoofers",
    label: "Subwoofers",
    image: "media/methodology/subwoofers.webp",
    copy: "NCSW designs every system so maximum volume stays inside the subwoofer’s low-distortion range. We score the driver, curate it into a package, calculate the enclosure, and verify the installed system in the vehicle."
  },
  {
    key: "enclosure",
    label: "Enclosure",
    image: "media/methodology/enclosure.webp",
    copy: "The enclosure is a component, not a container, and we compute it rather than copy it from a chart. We size the box to the driver's own compliance, damping, and resonance, Qtc = Qts x sqrt(1 + Vas/Vb), and to how your car's cabin reinforces the low end, then fabricate it to fit that one driver in that one vehicle."
  },
  {
    key: "treatment",
    label: "Treatment",
    image: "media/methodology/treatment.webp",
    copy: "Sound treatment exists to keep any part of the car from being excited into an instrument of its own. We damp resonant metal, decouple the plastic that would rattle, and absorb energy inside doors and cavities. Each material is chosen on its measured spec rather than its brand, and placed only where the panel needs it, so the work is exact and nothing is wasted."
  }
];

function SubwooferMethodologyApp() {
  useArticleReveal("subwoofer-methodology");

  React.useEffect(() => {
    const mount = document.getElementById("subwooferArticleChart");
    if (mount && window.SubwooferFrontierChart && !mount.dataset.rendered) {
      mount.dataset.rendered = "true";
      ReactDOM.createRoot(mount).render(<SubwooferFrontierChart />);
    }
  }, []);

  return (
    <div className="article-page">
      <Navbar />
      <main>
        <MethodologyHero
          eyebrow="Methodology / Subwoofers"
          action="Back to methodology"
          actionHref="North Coast Homepage.html#methodology-intro"
          heading="NCSW designs every system so maximum volume stays inside the subwoofer’s low-distortion range."
          lead="A subwoofer is not chosen as a loose part. We audit the driver data, score physical capability, classify the driver by the alignments it can support, and build sound-system packages around the vehicle, enclosure, amplifier, electrical supply, and DSP. After installation, we verify the finished system in the car. The standard is the same at every price: full volume still has to be clean volume."
          image="media/methodology/methods-3.webp"
          imageAlt="Subwoofer drivers and installation tools laid out on a workshop bench"
        />

        {SUBWOOFER_SECTIONS.map((section) => (
          <ArticleSection key={section.label} label={section.label} heading={section.heading} lead={section.lead}>
            {section.figure && <ArticleFigure {...section.figure} />}
          </ArticleSection>
        ))}

        <ArticleSection
          label="Physical margin"
          heading="What a tune cannot add."
          lead={[
            "A tune can shape response. It can blend the substage with the front stage. It can remove unnecessary peaks, protect the driver from wasteful low-frequency travel, and make two different systems follow the same target curve.",
            "It cannot add cone area. It cannot create excursion the driver does not have. It cannot make a voice coil shed heat faster. It cannot turn an unsuitable alignment into the right one. It cannot make an amplifier produce clean voltage after it has run out.",
            "That is why the package has to be designed before the tune begins. The DSP is powerful because the hardware was chosen to give it enough clean range to work with."
          ]}
        >
          <ArticleEquation note="Displacement is cone area times clean travel. It is the currency of clean output at the bottom of the band, and no tune adds a cubic centimeter of it." />
        </ArticleSection>

        <ArticleSection
          label="Value frontier"
          heading="Clean output, plotted against price."
          lead="Run the score across the field of drivers and plot it against installed price, and the value curve becomes visible. Each point shows physical capability against cost. The score supports our package selection by showing which drivers have the margin to do the work, where added money buys more capability, and where it mostly buys something else."
        >
          <ArticleChart id="subwooferArticleChart" caption="<b>Clean output per dollar, sealed and ported.</b> The chart is not the package decision. It is the capability map we use before curating a package around the vehicle, alignment, amplifier, electrical demand, and customer goal." />
        </ArticleSection>

        <ArticleSection
          label="System tiers"
          heading="Every tier gets the same standard."
          lead={[
            "An entry system has a lower clean ceiling than a higher-tier system. That is normal. It has less displacement, less thermal reserve, and less margin. But it should still be honest. Full volume should still be clean volume.",
            "Higher tiers buy more capability: more clean output, more displacement, more thermal reserve, lower compression, better fitment options, and more headroom. They do not buy permission for the system to play distorted louder.",
            "That is the economic argument. We are not trying to find the cheapest driver that survives. We are building packages where the money goes toward the parts of the system that actually expand clean performance."
          ]}
        >
          <ArticleCallout>The chart shows the physics. The package is the curated result. The tune makes it behave in the car.</ArticleCallout>
        </ArticleSection>

        <ArticleSection label="The method" heading="The method.">
          <ArticleSteps steps={[
            { title: "Audit", body: "Check the published driver data for internal consistency before it becomes the basis of a recommendation." },
            { title: "Score", body: "Measure physical capability: displacement, thermal capacity, power demand, price, and the limits a tune cannot add." },
            { title: "Classify", body: "Place the driver in the alignments it can actually support: sealed, ported, infinite baffle, or a narrower subset." },
            { title: "Select", body: "Build the package around the vehicle, available space, install type, amplifier, electrical demand, customer goal, and price tier." },
            { title: "Calculate", body: "Set the final enclosure volume, port tuning where used, and fitment details for the chosen driver and vehicle." },
            { title: "Verify", body: "Tune to the target curve, measure compression in the installed car, and set maximum volume below the first practical ceiling." }
          ]} />
        </ArticleSection>

        <MethodologyRelated cards={METHODOLOGY_CARDS} current="subwoofers" />
      </main>
      <Footer />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<SubwooferMethodologyApp />);
