import { useLocation, useNavigate } from "react-router-dom";
import { BOOKING_URL } from "./Header";
import { RevealOnScroll, StaggerContainer, StaggerItem } from "./RevealOnScroll";

const NAVIGATE_LINKS = [
  { label: "Fleet", href: "#fleet", id: "fleet" },
  { label: "Services", href: "#services", id: "services" },
  { label: "Private Jet", href: "#private-jet", id: "private-jet" },
  { label: "50 States", href: "#coverage", id: "coverage" },
  { label: "Photoshoots", href: "#photoshoots", id: "photoshoots" },
  { label: "Policies", href: "#policies", id: "policies" },
  { label: "About", href: "#about", id: "about" },
  { label: "FAQs", href: "#faq", id: "faq" },
  { label: "Contact", href: "#contact", id: "contact" },
];

const LOCATIONS = [
  "All 50 States",
  "Tri-State",
  "Atlanta",
  "Miami",
  "International",
];

const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://instagram.com/smooveluxurytransportation" },
  { label: "TikTok", href: "https://www.tiktok.com/@smooveluxurytransportation" },
];

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const navigate = useNavigate();
  const location = useLocation();

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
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

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => scrollToId(id), 120);
    } else {
      scrollToId(id);
    }
  };

  const linkClass =
    "font-heading uppercase text-[clamp(36px,3.7vw,68px)] leading-[1.1] tracking-[0.01em] font-normal text-white hover:text-[#b3122e] transition-all duration-200 block whitespace-nowrap";
  const headingClass =
    "font-heading text-sm sm:text-[15px] font-normal tracking-[0.2em] text-[#b3122e] uppercase mb-5";

  return (
    <footer className="bg-[#07070a] text-white pt-[80px] pb-10 overflow-hidden">
      <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8">
        <StaggerContainer staggerDelay={0.08} className="grid grid-cols-1 md:grid-cols-2 min-[1200px]:grid-cols-[auto_auto_auto_auto] min-[1200px]:justify-between gap-[40px]">
          {/* Navigate */}
          <StaggerItem yOffset={20}>
            <h4 className={headingClass}>Navigate</h4>
            <ul className="space-y-1">
              {NAVIGATE_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.id)}
                    className={linkClass}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </StaggerItem>

          {/* Locations (Single column) */}
          <StaggerItem yOffset={20}>
            <h4 className={headingClass}>Locations</h4>
            <ul className="space-y-1">
              {LOCATIONS.map((city) => (
                <li key={city}>
                  <span className={`${linkClass} cursor-default`}>{city}</span>
                </li>
              ))}
            </ul>
          </StaggerItem>

          {/* Book Online */}
          <StaggerItem yOffset={20}>
            <h4 className={headingClass}>Book Online</h4>
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${linkClass} inline-block`}
            >
              Book
              <br />
              online ↗
            </a>
          </StaggerItem>

          {/* Follow Us */}
          <StaggerItem yOffset={20}>
            <h4 className={headingClass}>Follow Us</h4>
            <ul className="space-y-1">
              {SOCIAL_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </StaggerItem>
        </StaggerContainer>

        {/* Transparent Logo Centered Above Divider */}
        <RevealOnScroll delay={0.12} yOffset={20} className="mt-14 mb-10 flex justify-center">
          <img
            src="/images/logo-transparent.png"
            alt="Smoove Luxury Transportation"
            className="w-[220px] sm:w-[240px] h-auto object-contain"
          />
        </RevealOnScroll>

        {/* Bottom Copyright Row */}
        <div className="border-t border-white/10 pt-8 text-center">
          <span className="text-xs font-sans tracking-[0.1em] text-zinc-500 uppercase">
            © {currentYear} Smoove Luxury Transportation
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
