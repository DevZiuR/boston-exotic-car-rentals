import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { BOOKING_URL } from "./Header";

const MobileCTA = () => {
  const location = useLocation();
  const [pastHero, setPastHero] = useState(false);
  const [contactVisible, setContactVisible] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isExcludedRoute =
    location.pathname.includes("contact") ||
    location.pathname.includes("book");

  useEffect(() => {
    const handleMenuToggle = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      setMenuOpen(Boolean(custom.detail));
    };
    window.addEventListener("smoove:mobile-menu", handleMenuToggle);
    return () => {
      window.removeEventListener("smoove:mobile-menu", handleMenuToggle);
    };
  }, []);

  useEffect(() => {
    const heroEl = document.getElementById("home");
    const curtainEl = document.getElementById("curtain-overlay");
    const contactEl = document.getElementById("contact");
    const footerEl = document.querySelector("footer");

    const updatePastHero = () => {
      if (!heroEl) {
        setPastHero(true);
        return;
      }

      if (curtainEl) {
        // Curtain overlay slides up over the sticky hero; show bar only once past the hero
        const curtainTop = curtainEl.getBoundingClientRect().top;
        setPastHero(curtainTop <= Math.min(120, window.innerHeight * 0.16));
      } else {
        const heroHeight = heroEl.offsetHeight || window.innerHeight;
        setPastHero(window.scrollY >= heroHeight * 0.9);
      }
    };

    updatePastHero();
    window.addEventListener("scroll", updatePastHero, { passive: true });
    window.addEventListener("resize", updatePastHero, { passive: true });

    const observers: IntersectionObserver[] = [];

    if (contactEl) {
      const contactObs = new IntersectionObserver(
        ([entry]) => {
          setContactVisible(entry.isIntersecting);
        },
        { threshold: 0.05 }
      );
      contactObs.observe(contactEl);
      observers.push(contactObs);
    }

    if (footerEl) {
      const footerObs = new IntersectionObserver(
        ([entry]) => {
          setFooterVisible(entry.isIntersecting);
        },
        { threshold: 0.02 }
      );
      footerObs.observe(footerEl);
      observers.push(footerObs);
    }

    return () => {
      window.removeEventListener("scroll", updatePastHero);
      window.removeEventListener("resize", updatePastHero);
      observers.forEach((obs) => obs.disconnect());
    };
  }, [location.pathname]);

  const isVisible =
    !isExcludedRoute &&
    !menuOpen &&
    pastHero &&
    !contactVisible &&
    !footerVisible;

  return (
    <div
      aria-hidden={!isVisible}
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden px-3 pointer-events-none"
      style={{
        paddingBottom: "max(8px, env(safe-area-inset-bottom))",
        transform: isVisible ? "translate3d(0, 0, 0)" : "translate3d(0, 120%, 0)",
        opacity: isVisible ? 1 : 0,
        transition:
          "transform 300ms cubic-bezier(0.16, 1, 0.3, 1), opacity 250ms ease",
        willChange: "transform, opacity",
      }}
    >
      <a
        href={BOOKING_URL}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={isVisible ? 0 : -1}
        className={`cta-btn w-full h-[48px] rounded-[4px] bg-[#b3122e] hover:bg-[#8e0e24] text-white uppercase flex items-center justify-center shadow-2xl transition-colors ${
          isVisible ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        BOOK NOW
      </a>
    </div>
  );
};

export default MobileCTA;
