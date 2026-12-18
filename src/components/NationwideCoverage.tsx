import { ArrowUpRight, MapPin } from "lucide-react";
import { RevealOnScroll, StaggerContainer, StaggerItem } from "./RevealOnScroll";

const FEATURED_CITIES = [
  {
    name: "Tri-State",
    cityValue: "Tri-State",
    detail: "New York, New Jersey, Connecticut & Pennsylvania",
  },
  {
    name: "Atlanta",
    cityValue: "Atlanta",
    detail: "Metro Atlanta & Georgia",
  },
  {
    name: "Miami",
    cityValue: "Miami",
    detail: "Miami & South Florida",
  },
] as const;

const FEATURED_STATE_SET = new Set([
  "New York",
  "New Jersey",
  "Connecticut",
  "Pennsylvania",
  "Georgia",
  "Florida",
]);

const US_STATES = [
  "Alabama",
  "Alaska",
  "Arizona",
  "Arkansas",
  "California",
  "Colorado",
  "Connecticut",
  "Delaware",
  "Florida",
  "Georgia",
  "Hawaii",
  "Idaho",
  "Illinois",
  "Indiana",
  "Iowa",
  "Kansas",
  "Kentucky",
  "Louisiana",
  "Maine",
  "Maryland",
  "Massachusetts",
  "Michigan",
  "Minnesota",
  "Mississippi",
  "Missouri",
  "Montana",
  "Nebraska",
  "Nevada",
  "New Hampshire",
  "New Jersey",
  "New Mexico",
  "New York",
  "North Carolina",
  "North Dakota",
  "Ohio",
  "Oklahoma",
  "Oregon",
  "Pennsylvania",
  "Rhode Island",
  "South Carolina",
  "South Dakota",
  "Tennessee",
  "Texas",
  "Utah",
  "Vermont",
  "Virginia",
  "Washington",
  "West Virginia",
  "Wisconsin",
  "Wyoming",
] as const;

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
  const handleStateClick = (state: string) => {
    if (["New York", "New Jersey", "Connecticut", "Pennsylvania"].includes(state)) {
      scrollToContact({ city: "Tri-State" });
    } else if (state === "Georgia") {
      scrollToContact({ city: "Atlanta" });
    } else if (state === "Florida") {
      scrollToContact({ city: "Miami" });
    } else {
      scrollToContact({ city: "Other City", customCity: state });
    }
  };

  return (
    <section
      id="coverage"
      className="py-20 md:py-28 bg-black text-white overflow-hidden border-b border-white/10"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1200px]">
        {/* Centered Header */}
        <RevealOnScroll delay={0} yOffset={20} className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold tracking-[0.2em] text-[#b3122e] font-mono uppercase block mb-4">
            Nationwide Coverage
          </span>
          <h2 className="text-white leading-[1.0] tracking-[-0.02em]">
            <span className="font-heading uppercase text-4xl sm:text-5xl md:text-6xl">
              SERVING ALL{" "}
            </span>
            <span className="about-statement italic lowercase text-[42px] sm:text-[54px] md:text-[66px]">
              50 states.
            </span>
          </h2>
          <p className="mt-5 font-sans text-sm sm:text-base text-zinc-400 leading-relaxed">
            Chauffeur service nationwide across every US state, with featured
            cities in the Tri-State, Atlanta and Miami — plus international
            service on request.
          </p>
        </RevealOnScroll>

        {/* Featured Cities */}
        <StaggerContainer
          staggerDelay={0.08}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-8"
        >
          {FEATURED_CITIES.map((hub) => (
            <StaggerItem key={hub.name} yOffset={20}>
              <button
                type="button"
                onClick={() => scrollToContact({ city: hub.cityValue })}
                className="group w-full text-left bg-[#161616] border border-neutral-800 hover:border-white/25 rounded-2xl p-6 transition-colors duration-300 flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-[#b3122e]">
                    <MapPin className="w-3.5 h-3.5" />
                    Featured City
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-[#b3122e] transition-colors" />
                </div>
                <div>
                  <h3 className="font-heading text-2xl font-normal text-white tracking-wide">
                    {hub.name}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm font-sans text-zinc-400">
                    {hub.detail}
                  </p>
                </div>
              </button>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Clean 50-State Directory */}
        <RevealOnScroll delay={0.08} yOffset={24}>
          <div className="bg-[#161616] border border-neutral-800 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-5 mb-6 border-b border-white/10">
              <span className="font-heading text-sm uppercase tracking-[0.18em] text-white">
                All 50 States
              </span>
              <div className="flex flex-wrap items-center gap-4 text-xs font-sans text-zinc-400">
                <span className="inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#b3122e]" aria-hidden="true" />
                  Featured hub states
                </span>
                <span className="text-zinc-500">·</span>
                <span>International on request</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-2">
              {US_STATES.map((state) => {
                const isFeatured = FEATURED_STATE_SET.has(state);
                return (
                  <button
                    key={state}
                    type="button"
                    onClick={() => handleStateClick(state)}
                    className="group flex items-center gap-2 py-1.5 text-left font-sans text-sm font-normal tracking-normal normal-case text-zinc-300 hover:text-white transition-colors cursor-pointer"
                    style={{
                      fontFamily: '"Inter", sans-serif',
                      fontWeight: isFeatured ? 500 : 400,
                      letterSpacing: "0.01em",
                      lineHeight: "1.4",
                    }}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full flex-shrink-0 transition-colors ${
                        isFeatured
                          ? "bg-[#b3122e]"
                          : "bg-white/20 group-hover:bg-[#b3122e]"
                      }`}
                      aria-hidden="true"
                    />
                    <span className={isFeatured ? "text-white" : undefined}>
                      {state}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </RevealOnScroll>

        {/* Bottom CTA */}
        <RevealOnScroll delay={0.12} yOffset={20} className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => scrollToContact()}
            className="cta-btn min-h-[48px] px-8 py-3.5 bg-[#b3122e] hover:bg-[#8e0e24] text-white uppercase rounded-sm shadow-xl transition-colors duration-300 inline-flex items-center justify-center gap-2"
          >
            <span>Request a ride in your city</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </RevealOnScroll>
      </div>
    </section>
  );
};

export default NationwideCoverage;
