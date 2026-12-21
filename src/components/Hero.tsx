import React, { forwardRef, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const BOOKING_URL = "https://smooveluxurybooking.as.me/schedule/b24e2156";

const getInitialHeroVisible = (): boolean => {
  if (typeof window === "undefined") return true;
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  } catch {
    return true;
  }
  return false;
};

const Hero = forwardRef<HTMLElement>((_props, ref) => {
  const navigate = useNavigate();
  const bgRef = useRef<HTMLDivElement>(null);
  const [heroVisible, setHeroVisible] = useState<boolean>(() => getInitialHeroVisible());
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleMotionChange = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setHeroVisible(true);
    };
    handleMotionChange();
    mq.addEventListener("change", handleMotionChange);

    if (mq.matches || heroVisible) {
      return () => mq.removeEventListener("change", handleMotionChange);
    }

    const onLift = () => setHeroVisible(true);
    window.addEventListener("smoove:curtain-lift", onLift);
    const safetyTimer = window.setTimeout(() => setHeroVisible(true), 2800);

    return () => {
      mq.removeEventListener("change", handleMotionChange);
      window.removeEventListener("smoove:curtain-lift", onLift);
      window.clearTimeout(safetyTimer);
    };
  }, [heroVisible]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (window.scrollY > window.innerHeight * 1.5) {
            ticking = false;
            return;
          }
          if (bgRef.current) {
            const currentScroll = window.scrollY;
            const offset = currentScroll * 0.2;
            bgRef.current.style.transform = `translate3d(0, ${offset}px, 0)`;
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const revealStyle = (delayMs: number): React.CSSProperties => ({
    opacity: heroVisible ? 1 : 0,
    transform:
      reducedMotion || heroVisible
        ? "translate3d(0, 0, 0)"
        : "translate3d(0, 22px, 0)",
    transition: reducedMotion
      ? "none"
      : `opacity 700ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, transform 700ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`,
    willChange: reducedMotion ? "auto" : "opacity, transform",
  });

  return (
    <section
      ref={ref}
      id="home"
      className="sticky top-0 z-[1] min-h-screen w-full max-w-full bg-black flex flex-col justify-end md:justify-center items-start overflow-hidden pt-24 pb-24 md:pt-28 md:pb-16 will-change-[transform,opacity]"
    >
      {/* Background Image with Parallax */}
      <div
        ref={bgRef}
        className="absolute inset-0 z-0 overflow-hidden hero-parallax-bg"
        style={{ willChange: "transform", transform: "translate3d(0, 0, 0)" }}
      >
        {/* Mobile Background Video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          poster="/images/hero-bg.png"
          className="md:hidden w-full h-full object-cover"
          ref={(el) => {
            if (el) {
              el.muted = true;
            }
          }}
        >
          <source src="/videos/hero-bg.mp4" type="video/mp4" />
        </video>

        {/* Desktop: top-left scaled so her head & raised hand stay >=32px below nav links and she sits in the right half */}
        <img
          src="/images/hero-bg.png"
          alt="Smoove Luxury Transportation"
          className="hidden md:block w-full h-full object-cover object-top origin-top-left scale-[1.28]"
        />

        {/* Mobile bottom-up gradient */}
        <div
          className="md:hidden absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,0.94) 0%, rgba(0,0,0,0.78) 38%, rgba(0,0,0,0.22) 62%, rgba(0,0,0,0) 80%)",
          }}
        />

        {/* Subtle left-to-right dark gradient over photo for text legibility */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.38) 42%, rgba(0,0,0,0) 75%)",
          }}
        />

        {/* Short bottom fade into black */}
        <div
          className="hidden md:block absolute inset-x-0 bottom-0 h-32"
          style={{
            background:
              "linear-gradient(to top, #000000 0%, rgba(0,0,0,0) 100%)",
          }}
        />
      </div>

      {/* Main Content — shifted slightly left & down for clear breathing room from her raised hand */}
      <div className="relative z-10 w-full px-5 sm:px-8 md:pl-[40px] lg:pl-[48px] md:pr-8 md:mt-10 lg:mt-12 text-left flex flex-col items-start">
        <div className="flex flex-col items-start w-full max-w-full overflow-hidden">
          {/* H1: Condensed Bold Uppercase + Italic Serif Accent */}
          <h1 className="text-left text-[clamp(2.35rem,10.2vw,3.9rem)] sm:text-[clamp(3.6rem,7.8vw,6.8rem)] lg:text-[clamp(4.4rem,7.4vw,7.6rem)] leading-[1.0] mb-5 md:mb-6 drop-shadow-[0_6px_28px_rgba(0,0,0,0.9)] max-w-full">
            <span
              style={revealStyle(0)}
              className="block font-heading font-bold uppercase text-white tracking-[0.01em] leading-[1.0] whitespace-nowrap"
            >
              ARRIVE UNDER
            </span>
            <span
              style={revealStyle(120)}
              className="block hero-serif-accent text-[#b3122e] text-[1.16em] leading-[0.98] tracking-[-0.01em] whitespace-nowrap mt-0.5"
            >
              the stars.
            </span>
          </h1>

          {/* Subtext */}
          <p
            style={revealStyle(240)}
            className="font-sans font-light text-sm sm:text-[15px] md:text-base text-[#cfcfcf] max-w-[520px] leading-relaxed tracking-[0.01em] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]"
          >
            Chauffeured Escalades, Maybachs and Sprinters. All 50 states.
          </p>
        </div>

        {/* Action Buttons */}
        <div
          id="hero-actions"
          style={revealStyle(360)}
          className="relative z-10 mt-8 sm:mt-9 md:mt-11 flex flex-col sm:flex-row items-start sm:items-center justify-start gap-5 sm:gap-8 w-full sm:w-auto"
        >
          <button
            type="button"
            onClick={() =>
              window.open(BOOKING_URL, "_blank", "noopener,noreferrer")
            }
            className="cta-btn group relative w-full sm:w-auto px-10 py-[18px] bg-[#b3122e] hover:bg-[#c81635] text-white uppercase rounded-sm shadow-[0_8px_24px_rgba(0,0,0,0.45)] hover:shadow-[0_12px_36px_rgba(179,18,46,0.45)] hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center"
          >
            <span className="relative z-10 tracking-[0.16em]">BOOK YOUR RIDE</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/fleet")}
            className="cta-btn group min-h-[48px] py-3 px-1 bg-transparent border-0 text-[#e5e5e5] hover:text-white active:underline focus-visible:underline underline-offset-4 decoration-[#e5e5e5] uppercase transition-colors duration-300 inline-flex items-center gap-2.5"
          >
            <span className="tracking-[0.14em] group-active:underline group-focus-visible:underline underline-offset-4">
              VIEW THE FLEET
            </span>
            <ArrowRight className="w-4 h-4 text-[#b3122e] transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </section>
  );
});

Hero.displayName = "Hero";

export default Hero;
