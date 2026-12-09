import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { BOOKING_URL } from "./Header";

const MobileCTA = () => {
  const location = useLocation();
  const [heroButtonsVisible, setHeroButtonsVisible] = useState(true);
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
    const heroActionsEl = document.getElementById("hero-actions");
    const contactEl = document.getElementById("contact");
    const footerEl = document.querySelector("footer");

    if (!heroActionsEl) {
      setHeroButtonsVisible(false);
    }

    const observers: IntersectionObserver[] = [];

    if (heroActionsEl) {
      const heroObs = new IntersectionObserver(
        ([entry]) => {
          setHeroButtonsVisible(entry.isIntersecting);
        },
        { threshold: 0.05 }
      );
      heroObs.observe(heroActionsEl);
      observers.push(heroObs);
    }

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
      observers.forEach((obs) => obs.disconnect());
    };
  }, [location.pathname]);

  const isVisible =
    !isExcludedRoute &&
    !menuOpen &&
    !heroButtonsVisible &&
    !contactVisible &&
    !footerVisible;

  return (
    <div
      aria-hidden={!isVisible}
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden px-[12px] pointer-events-none"
      style={{
        paddingBottom: "max(12px, env(safe-area-inset-bottom))",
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
        className={`cta-btn w-full h-[52px] rounded-[4px] bg-[#b3122e] hover:bg-[#8e0e24] text-white uppercase flex items-center justify-center shadow-2xl transition-colors ${
          isVisible ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        BOOK NOW
      </a>
    </div>
  );
};

export default MobileCTA;
