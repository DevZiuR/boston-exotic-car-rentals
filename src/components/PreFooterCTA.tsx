import RevealOnScroll from "./RevealOnScroll";
import { ArrowUpRight } from "lucide-react";
import { BOOKING_URL } from "./Header";

const PreFooterCTA = () => {
  return (
    <section className="w-full py-12 sm:py-16 bg-black overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="relative w-full rounded-3xl overflow-hidden bg-[#0b0b0e] border border-white/10 md:border-0 md:h-[540px] lg:h-[600px]">
          {/* Mobile: Image on top */}
          <div className="md:hidden relative w-full aspect-[4/3] overflow-hidden">
            <img
              src="/images/herov2.png"
              alt="Smoove Luxury Transportation"
              loading="lazy"
              className="w-full h-full object-cover object-[58%_15%]"
            />
          </div>

          {/* Desktop: Full background image repositioned & scaled (no mirror due to ESCALADE text) */}
          <img
            src="/images/herov2.png"
            alt="Smoove Luxury Transportation"
            loading="lazy"
            className="hidden md:block absolute inset-0 w-full h-full object-cover object-top origin-top-left scale-[1.15]"
          />

          {/* Desktop: Left-to-right gradient overlay */}
          <div
            className="hidden md:block absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.6) 45%, rgba(0,0,0,0.12) 72%, rgba(0,0,0,0) 100%)",
            }}
          />

          {/* Content: Below image on mobile, left-aligned on desktop */}
          <div className="relative md:absolute md:inset-0 flex flex-col items-start justify-center text-left p-6 sm:p-10 md:pl-14 lg:pl-20 md:max-w-[600px]">
            <RevealOnScroll delay={0} yOffset={20}>
              <h2 className="text-white mb-6 sm:mb-8 drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] text-left">
                <span className="block font-heading text-white uppercase text-[40px] sm:text-[52px] md:text-[60px] lg:text-[72px] leading-[1.0] tracking-[-0.02em]">
                  YOUR RIDE,
                </span>
                <span className="block about-statement italic lowercase text-white text-[44px] sm:text-[58px] md:text-[66px] lg:text-[80px] leading-[0.95] tracking-[-0.02em] mt-1">
                  under the stars.
                </span>
              </h2>
            </RevealOnScroll>

            <RevealOnScroll delay={0.08} yOffset={24}>
              <a
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="cta-btn inline-flex items-center justify-center gap-2 bg-[#b3122e] hover:bg-[#8e0e24] text-white px-8 py-3.5 min-h-[48px] rounded-sm uppercase transition-colors duration-300 shadow-xl"
              >
                Book Your Ride
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </RevealOnScroll>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PreFooterCTA;
