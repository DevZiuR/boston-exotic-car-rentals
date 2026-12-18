import React, { forwardRef, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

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
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    if (mq.matches) {
      setHeroVisible(true);
      return;
    }

    if (heroVisible) return;

    const onLift = () => setHeroVisible(true);
    window.addEventListener("smoove:curtain-lift", onLift);
    const safetyTimer = window.setTimeout(() => setHeroVisible(true), 2800);

    return () => {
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

  return (
    <section
      ref={ref}
      id="home"
      className="sticky top-0 z-[1] min-h-screen bg-black flex flex-col justify-end md:justify-center items-start overflow-hidden pt-24 pb-24 md:pt-28 md:pb-16 will-change-[transform,opacity]"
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
              "linear-gradient(to top, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.82) 38%, rgba(0,0,0,0.25) 62%, rgba(0,0,0,0) 80%)",
          }}
        />

        {/* Desktop left-to-right gradient */}
        <div
          className="hidden md:block absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0.05) 65%, rgba(0,0,0,0) 100%)",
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

      {/* Main Content */}
      <div className="relative z-10 w-full px-5 sm:px-8 md:px-0 md:pl-[96px] md:max-w-[calc(660px+96px)] text-left flex flex-col items-start">
        <div
          className="flex flex-col items-start w-full"
          style={{
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible
              ? "translate3d(0, 0, 0)"
              : "translate3d(0, 22px, 0)",
            transition: reducedMotion
              ? "none"
              : "opacity 700ms cubic-bezier(0.16, 1, 0.3, 1) 80ms, transform 700ms cubic-bezier(0.16, 1, 0.3, 1) 80ms",
            willChange: "opacity, transform",
          }}
        >
          <h1 className="text-white mb-5 md:mb-6 drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] text-left">
            <span className="block font-heading text-white uppercase text-[48px] sm:text-[56px] md:text-[72px] lg:text-[84px] leading-[1.0] tracking-[-0.02em]">
              ARRIVE UNDER
            </span>
            <span className="block about-statement italic lowercase text-white text-[53px] sm:text-[62px] md:text-[80px] lg:text-[92px] leading-[0.95] tracking-[-0.02em] mt-1">
              the stars.
            </span>
          </h1>

          <p className="text-sm sm:text-base md:text-xl text-white/90 font-sans max-w-xl leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] tracking-wide">
            Nationwide luxury chauffeur service across all 50 states — Escalades,
            Maybachs, Rolls-Royces and Sprinters, featured in the Tri-State,
            Atlanta and Miami.
          </p>
        </div>

        {/* Action Buttons */}
        <div
          id="hero-actions"
          className="relative z-10 mt-6 sm:mt-8 md:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-start gap-3 sm:gap-4 w-full sm:w-auto"
          style={{
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible
              ? "translate3d(0, 0, 0)"
              : "translate3d(0, 22px, 0)",
            transition: reducedMotion
              ? "none"
              : "opacity 700ms cubic-bezier(0.16, 1, 0.3, 1) 220ms, transform 700ms cubic-bezier(0.16, 1, 0.3, 1) 220ms",
            willChange: "opacity, transform",
          }}
        >
          <button
            onClick={() =>
              window.open(BOOKING_URL, "_blank", "noopener,noreferrer")
            }
            className="cta-btn group relative w-full sm:w-auto min-h-[48px] px-8 py-3.5 bg-[#b3122e] text-white uppercase transition-all duration-300 hover:bg-[#8e0e24] overflow-hidden rounded-sm shadow-xl flex items-center justify-center"
          >
            <span className="relative z-10">Book Your Ride</span>
          </button>

          <button
            onClick={() => navigate("/fleet")}
            style={{ border: "1px solid rgba(255,255,255,0.7)" }}
            className="cta-btn w-full sm:w-auto min-h-[48px] px-8 py-3.5 bg-transparent text-white uppercase transition-all duration-300 rounded-sm hover:bg-[rgba(255,255,255,0.1)] flex items-center justify-center"
          >
            View the Fleet
          </button>
        </div>
      </div>
    </section>
  );
});

Hero.displayName = "Hero";

export default Hero;
