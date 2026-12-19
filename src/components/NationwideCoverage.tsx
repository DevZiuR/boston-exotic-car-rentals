import { useState } from "react";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { RevealOnScroll } from "./RevealOnScroll";
import USCoverageMap from "./USCoverageMap";
import {
  ALL_STATE_ABBREVIATIONS,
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
  const [activeRegion, setActiveRegion] = useState<CoverageRegionId | null>(null);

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
        {/* Top Horizontal Header Bar */}
        <RevealOnScroll delay={0} yOffset={20}>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
            <div>
              <span className="text-xs font-bold tracking-[0.2em] text-[#b3122e] font-mono uppercase block mb-3">
                Nationwide Coverage
              </span>
              <h2 className="font-heading uppercase text-white text-4xl sm:text-5xl md:text-6xl leading-[1.0] tracking-[-0.02em]">
                SERVING ALL 50 STATES.
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 lg:gap-6">
              <p className="font-sans text-sm sm:text-base text-zinc-400 leading-relaxed max-w-md">
                Nationwide chauffeur service across every US state — featured in
                the Tri-State, Atlanta and Miami, with international on request.
              </p>
              <button
                type="button"
                onClick={() => scrollToContact()}
                className="cta-btn flex-shrink-0 w-full sm:w-auto min-h-[48px] px-7 py-3.5 bg-[#b3122e] hover:bg-[#8e0e24] text-white uppercase rounded-sm shadow-xl transition-colors duration-300 inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Request a ride in your city</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </RevealOnScroll>

        {/* Full-Width Horizontal Interactive Panoramic US Map */}
        <RevealOnScroll delay={0.06} yOffset={24}>
          <USCoverageMap
            activeRegion={activeRegion}
            onHoverRegion={setActiveRegion}
            onSelectState={handleSelectState}
            onSelectPin={handleSelectPin}
          />
        </RevealOnScroll>

        {/* Horizontal Interactive Region Bar */}
        <RevealOnScroll delay={0.1} yOffset={20}>
          <div
            role="list"
            aria-label="Service regions"
            className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
          >
            {COVERAGE_HUBS.map((hub) => {
              const isHighlighted = activeRegion === hub.id;
              return (
                <button
                  key={hub.id}
                  type="button"
                  role="listitem"
                  onMouseEnter={() => setActiveRegion(hub.id)}
                  onMouseLeave={() => setActiveRegion(null)}
                  onFocus={() => setActiveRegion(hub.id)}
                  onBlur={() => setActiveRegion(null)}
                  onClick={() => scrollToContact(hub.prefill)}
                  className={`group w-full flex items-center justify-between gap-3 px-5 py-4 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                    isHighlighted
                      ? "bg-[#1a1418] border-[#b3122e] shadow-[0_0_24px_rgba(179,18,46,0.2)]"
                      : "bg-[#121217] border-white/10 hover:border-white/25 hover:bg-[#17171e]"
                  }`}
                  style={{
                    fontFamily: '"Inter", sans-serif',
                    fontWeight: 500,
                    letterSpacing: "0.01em",
                    lineHeight: "1.35",
                  }}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-heading uppercase text-base tracking-wide text-white">
                        {hub.label}
                      </span>
                      {hub.badge && (
                        <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#e11d48]">
                          {hub.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs font-sans font-normal text-zinc-400 truncate">
                      {hub.subtitle}
                    </p>
                  </div>

                  <ChevronRight
                    className={`w-4 h-4 flex-shrink-0 transition-all duration-200 ${
                      isHighlighted
                        ? "text-[#e11d48] translate-x-0.5"
                        : "text-zinc-500 group-hover:text-white group-hover:translate-x-0.5"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Quiet 50-state abbreviation strip */}
          <p className="mt-5 text-center font-sans text-[11px] sm:text-xs text-zinc-500 leading-relaxed tracking-widest">
            {ALL_STATE_ABBREVIATIONS.join(" · ")}
          </p>
        </RevealOnScroll>
      </div>
    </section>
  );
};

export default NationwideCoverage;
