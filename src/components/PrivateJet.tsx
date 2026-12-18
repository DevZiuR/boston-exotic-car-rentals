import { ArrowUpRight, Plane } from "lucide-react";
import { RevealOnScroll } from "./RevealOnScroll";

const scrollToPrivateJetBooking = () => {
  window.dispatchEvent(
    new CustomEvent("smoove:prefill-contact", {
      detail: { service: "Private jet" },
    })
  );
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

const PrivateJet = () => {
  return (
    <section
      id="private-jet"
      className="py-20 md:py-28 bg-[#07070a] text-white overflow-hidden border-b border-white/10"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1200px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* Left Column: Copy & CTA */}
          <div className="lg:col-span-6">
            <RevealOnScroll delay={0} yOffset={20}>
              <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#b3122e] font-mono uppercase mb-4">
                <Plane className="w-3.5 h-3.5" />
                Private Jet &amp; Airport Transfers
              </span>
              <h2 className="text-white leading-[1.0] tracking-[-0.02em]">
                <span className="block font-heading uppercase text-4xl sm:text-5xl md:text-6xl">
                  PRIVATE JET
                </span>
                <span className="block about-statement italic lowercase text-[44px] sm:text-[56px] md:text-[68px] leading-[0.95] mt-1">
                  transfers.
                </span>
              </h2>
            </RevealOnScroll>

            <RevealOnScroll delay={0.08} yOffset={24}>
              <p className="mt-6 font-sans text-sm sm:text-base text-zinc-400 leading-relaxed max-w-lg">
                Private jet and airport transfers with a dedicated chauffeur in
                our Escalades, Maybachs, Rolls-Royces and Sprinters. Available
                across all 50 states — featured in the Tri-State, Atlanta and
                Miami — with international service on request.
              </p>
              <p className="mt-4 font-sans text-sm text-zinc-400">
                Rate on request
              </p>
            </RevealOnScroll>

            <RevealOnScroll delay={0.14} yOffset={20} className="mt-7">
              <button
                type="button"
                onClick={scrollToPrivateJetBooking}
                className="cta-btn min-h-[48px] px-8 py-3.5 bg-[#b3122e] hover:bg-[#8e0e24] text-white uppercase rounded-sm shadow-xl transition-colors duration-300 inline-flex items-center justify-center gap-2"
              >
                <span>Book</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </RevealOnScroll>
          </div>

          {/* Right Column: Visual Frame (Existing lightweight image) */}
          <div className="lg:col-span-6">
            <RevealOnScroll delay={0.1} yOffset={24}>
              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#161616] border border-neutral-800">
                <img
                  src="/about/door.webp"
                  alt="Chauffeur opening luxury vehicle door for private jet transfer"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(7,7,10,0.65) 0%, rgba(7,7,10,0.08) 45%, rgba(7,7,10,0) 100%)",
                  }}
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
                  <span className="font-heading text-xs uppercase tracking-[0.18em] text-white/90">
                    Private Aviation &amp; Airport Service
                  </span>
                  <span className="text-[11px] font-sans text-zinc-300">
                    All 50 States
                  </span>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PrivateJet;
