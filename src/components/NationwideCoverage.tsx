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
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1280px]">
        {/* Map-Led Two-Column Grid:
            Mobile: Heading -> Map -> Clickable List + State Abbreviations + CTA
            Desktop (lg+): Map on Left (cols 1-7, spanning rows 1-2), Heading + List + Abbreviations + CTA on Right (cols 8-12) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-x-12 xl:gap-x-16 items-center">
          {/* Heading (Top on mobile, Top-Right on desktop) */}
          <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1 self-end">
            <RevealOnScroll delay={0} yOffset={20}>
              <span className="text-xs font-bold tracking-[0.2em] text-[#b3122e] font-mono uppercase block mb-3">
                Nationwide Coverage
              </span>
              <h2 className="text-white leading-[0.98] tracking-[-0.02em]">
                <span className="block">
                  <span className="font-heading uppercase text-4xl sm:text-5xl xl:text-[54px]">
                    SERVING ALL{" "}
                  </span>
                  <span className="about-statement italic lowercase text-[42px] sm:text-[54px] xl:text-[62px]">
                    50 states
                  </span>
                </span>
                <span className="block mt-1">
                  <span className="font-heading uppercase text-4xl sm:text-5xl xl:text-[54px]">
                    NATIONWIDE{" "}
                  </span>
                  <span className="about-statement italic lowercase text-[42px] sm:text-[54px] xl:text-[62px]">
                    service.
                  </span>
                </span>
              </h2>
            </RevealOnScroll>
          </div>

          {/* Left Column on Desktop (Middle on mobile): Interactive US Map */}
          <div className="lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:row-span-2">
            <RevealOnScroll delay={0.06} yOffset={24}>
              <USCoverageMap
                activeRegion={activeRegion}
                onHoverRegion={setActiveRegion}
                onSelectState={handleSelectState}
                onSelectPin={handleSelectPin}
              />
            </RevealOnScroll>
          </div>

          {/* Right Column Bottom: Clickable List, Muted 50-State Codes & CTA */}
          <div className="lg:col-span-5 lg:col-start-8 lg:row-start-2 self-start">
            <RevealOnScroll delay={0.1} yOffset={24}>
              {/* Clickable Regions List (Reference-inspired chevron rows) */}
              <div className="border-t border-white/10" role="list" aria-label="Service regions">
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
                      className={`group w-full flex items-center justify-between gap-4 py-4 border-b border-white/10 text-left transition-colors duration-200 cursor-pointer ${
                        isHighlighted ? "border-b-[#b3122e]/60" : "hover:border-b-white/25"
                      }`}
                      style={{
                        fontFamily: '"Inter", sans-serif',
                        fontWeight: 500,
                        letterSpacing: "0.01em",
                        lineHeight: "1.4",
                      }}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`text-base sm:text-[17px] font-medium transition-colors duration-200 ${
                              isHighlighted
                                ? "text-white"
                                : "text-white/95 group-hover:text-white"
                            }`}
                          >
                            {hub.label}
                          </span>
                          {hub.badge && (
                            <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#b3122e]">
                              {hub.badge}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs sm:text-[13px] font-sans font-normal text-zinc-400 truncate">
                          {hub.subtitle}
                        </p>
                      </div>

                      <ChevronRight
                        className={`w-4 h-4 flex-shrink-0 transition-all duration-200 ${
                          isHighlighted
                            ? "text-[#b3122e] translate-x-1"
                            : "text-zinc-400 group-hover:text-[#b3122e] group-hover:translate-x-1"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Subtle 50-state abbreviation strip (mirroring reference's muted code list) */}
              <p className="mt-5 font-sans text-[11px] sm:text-xs text-zinc-500 leading-relaxed tracking-wider">
                {ALL_STATE_ABBREVIATIONS.join(", ")}
              </p>

              {/* CTA Button */}
              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => scrollToContact()}
                  className="cta-btn w-full sm:w-auto min-h-[48px] px-8 py-3.5 bg-[#b3122e] hover:bg-[#8e0e24] text-white uppercase rounded-sm shadow-xl transition-colors duration-300 inline-flex items-center justify-center gap-2"
                >
                  <span>Request a ride in your city</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NationwideCoverage;
