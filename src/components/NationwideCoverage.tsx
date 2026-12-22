import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import ScrollFade from "./ScrollFade";
import USCoverageMap from "./USCoverageMap";
import {
  COVERAGE_HUBS,
  getHubForStateFips,
  type CoverageRegionId,
} from "@/data/coverageHubs";

const scrollToContact = (prefill?: { city?: string; customCity?: string }) => {
  if (prefill) {
    window.dispatchEvent(new CustomEvent("smoove:prefill-contact", { detail: prefill }));
  }
  const el = document.getElementById("contact");
  if (!el) return;
  const header = document.querySelector("header");
  const headerHeight = header ? header.getBoundingClientRect().height : 80;
  if (window.lenis) {
    window.lenis.scrollTo(el, { offset: -headerHeight, duration: 1.4 });
  } else {
    const top = el.getBoundingClientRect().top + window.pageYOffset - headerHeight;
    window.scrollTo({ top, behavior: "smooth" });
  }
};

const NationwideCoverage = () => {
  const [hoveredName, setHoveredName] = useState<string | null>(null);

  const handleSelectState = (fips: string, stateName: string) => {
    const hub = getHubForStateFips(fips);
    if (hub === "tri-state") {
      scrollToContact({ city: "Tri-State" });
    } else if (hub === "atlanta") {
      scrollToContact({ city: "Atlanta" });
    } else if (hub === "miami") {
      scrollToContact({ city: "Miami" });
    } else {
      scrollToContact({ city: "Other City", customCity: stateName });
    }
  };

  const handleSelectPin = (
    pinId: Extract<CoverageRegionId, "tri-state" | "atlanta" | "miami">
  ) => {
    const hub = COVERAGE_HUBS.find((h) => h.id === pinId);
    if (hub) {
      scrollToContact(hub.prefill);
    }
  };

  return (
    <section
      id="coverage"
      className="py-20 md:py-28 bg-black text-white overflow-hidden border-b border-white/10"
    >
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Single Big Centered Headline */}
        <ScrollFade delayMs={0} durationMs={650} distancePx={24} className="text-center mb-6 sm:mb-10 md:mb-12">
          <h2 className="font-heading uppercase text-white text-5xl sm:text-6xl md:text-7xl lg:text-[84px] leading-[0.95] tracking-[-0.02em]">
            NATIONWIDE.
          </h2>
        </ScrollFade>

        {/* Open Full-Width Panoramic US Map (edge-to-edge on mobile) */}
        <ScrollFade delayMs={100} durationMs={750} distancePx={28} scaleFrom={0.98} className="-mx-4 sm:mx-0">
          <USCoverageMap
            onSelectState={handleSelectState}
            onSelectPin={handleSelectPin}
            onHoverStateName={setHoveredName}
          />
        </ScrollFade>

        {/* Minimal Footer Line + Single CTA */}
        <ScrollFade
          delayMs={180}
          durationMs={600}
          distancePx={20}
          className="mt-8 flex flex-col items-center gap-6 text-center"
        >
          <p className="font-sans text-xs sm:text-sm uppercase tracking-[0.2em] text-zinc-400 min-h-[20px]">
            {hoveredName
              ? `${hoveredName} — Click to request`
              : "All 50 states · Tri-State, Atlanta & Miami · International on request"}
          </p>

          <button
            type="button"
            onClick={() => scrollToContact()}
            className="cta-btn min-h-[48px] px-8 py-3.5 bg-[#b3122e] hover:bg-[#8e0e24] text-white uppercase rounded-sm shadow-xl transition-colors duration-300 inline-flex items-center justify-center gap-2"
          >
            <span>Request a ride in your city</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </ScrollFade>
      </div>
    </section>
  );
};

export default NationwideCoverage;
