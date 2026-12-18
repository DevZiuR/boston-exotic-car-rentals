import { useState, useEffect, useRef, useCallback } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
import { Button } from "./ui/button";
import { useNavigate, useLocation } from "react-router-dom";

export const BOOKING_URL = "https://smooveluxurybooking.as.me/schedule/b24e2156";

const cities = [
  {
    label: "All Vehicles",
    value: "all",
    image: "https://lirp.cdn-website.com/eccf826b/dms3rep/multi/opt/DSC07218-1000h.jpg",
    count: "Our full fleet",
  },
  {
    label: "New York",
    value: "New York",
    image: "https://www.bu.edu/admissions/files/2018/07/17-2005-AERIALS-101-cropped-e1535295662889-1200x675.jpg",
    count: "NYC & Tri-State",
  },
  {
    label: "Miami",
    value: "Miami",
    image: "https://www.jetbluevacations.com/cdn-cgi/image/f=auto,width=1920,height=1080/https://www.jetbluevacations.com/media/MIA_downtown_miami_38d2ff7562/MIA_downtown_miami_38d2ff7562.jpg",
    count: "South Florida",
  },
  {
    label: "Atlanta",
    value: "Atlanta",
    image: "https://media.cntraveler.com/photos/68d58043d2572d5127695fe6/16:9/w_2992,h_1683,c_limit/092525-Unwritten-Rules-Atlanta-GettyImages-1365974686webres-final.jpg",
    count: "Metro Atlanta",
  },
  {
    label: "Nationwide",
    value: "Nationwide",
    image: "https://www.civitatis.com/blog/wp-content/uploads/2025/01/los-angeles-scaled.jpg",
    count: "All 50 states + countries",
  },
];

const navLinks = [
  /// { name: "Reserve Fleet", path: "/fleet", hasDropdown: true },
  { name: "Our Fleet", id: "fleet" },
  { name: "Services", id: "services" },
  { name: "Private Jet", id: "private-jet" },
  { name: "50 States", id: "coverage" },
  { name: "PhotoShoots", id: "photoshoots" },
  { name: "Policies", id: "policies" },
  { name: "About", id: "about" },
  { name: "FAQs", id: "faq" },
  { name: "Contact", id: "contact" },
];

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [fleetDropdownOpen, setFleetDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open & notify listeners (e.g. MobileCTA)
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    window.dispatchEvent(new CustomEvent("smoove:mobile-menu", { detail: isOpen }));
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setFleetDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const header = document.querySelector("header");
      const headerHeight = header ? header.getBoundingClientRect().height : 80;
      if (window.lenis) {
        window.lenis.scrollTo(element, { offset: -headerHeight, duration: 1.4 });
      } else {
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerHeight;
        window.scrollTo({ top: offsetPosition, behavior: "smooth" });
      }
    }
  }, []);

  const handleNavClick = useCallback((link: { name: string; id?: string; path?: string }) => {
    setIsOpen(false);
    setFleetDropdownOpen(false);
    if (link.path) {
      navigate(link.path);
    } else if (link.id) {
      if (location.pathname !== "/") {
        navigate("/");
        setTimeout(() => {
          scrollToSection(link.id!);
        }, 100);
      } else {
        scrollToSection(link.id);
      }
    }
  }, [navigate, location.pathname, scrollToSection]);

  const handleCityClick = useCallback((city: string) => {
    setFleetDropdownOpen(false);
    if (city === "all") {
      navigate("/fleet");
    } else {
      navigate(`/fleet?city=${encodeURIComponent(city)}`);
    }
  }, [navigate]);

  const hasFullHero =
    location.pathname === "/" || location.pathname.startsWith("/fleet/");
  const isTransparent = hasFullHero && !scrolled;

  return (
    <header
      className={`fixed top-0 left-0 right-0 w-full z-50 transition-all duration-[250ms] ${
        isTransparent
          ? "bg-transparent border-b border-transparent"
          : "bg-black/85 backdrop-blur-md border-b border-white/10"
      }`}
    >
      {/* Soft top gradient behind transparent header so links stay readable */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 right-0 h-[160px] -z-10 transition-opacity duration-[250ms] ${
          isTransparent ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background:
            "linear-gradient(to bottom, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0) 100%)",
        }}
      />

      {/* Navbar */}
      <div className="w-full h-[88px] bg-transparent px-4 sm:px-6 lg:px-6 flex items-center">
        <div className="w-full max-w-[1400px] h-full mx-auto bg-transparent flex items-center">

          {/* Logo Section */}
          <div
            className="flex items-center px-2 sm:px-4 cursor-pointer bg-transparent"
            onClick={() => handleNavClick({ name: "Home", id: "home" })}
          >
            <img
              src="/images/logo-transparent.png"
              alt="Smoove Luxury Transportation"
              className="h-16 w-auto object-contain bg-transparent transition-all duration-300"
            />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex flex-1 justify-center items-center px-3 xl:px-6">
            <nav className="flex items-center gap-3.5 xl:gap-5">
              {navLinks.map((link) =>
                link.hasDropdown ? (
                  /* Fleet dropdown trigger */
                  <div
                    key={link.name}
                    ref={dropdownRef}
                    className="relative"
                    onMouseEnter={() => setFleetDropdownOpen(true)}
                    onMouseLeave={() => setFleetDropdownOpen(false)}
                  >
                    <button
                      onClick={() => handleNavClick(link)}
                      className="flex items-center gap-1.5 text-white hover:text-gray-300 font-bold font-onest text-sm tracking-wider uppercase transition-colors py-4 whitespace-nowrap"
                    >
                      {link.name}
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-300 ${fleetDropdownOpen ? "rotate-180" : "rotate-0"
                          }`}
                      />
                    </button>

                    {/* Horizontal Mega-menu */}
                    <div
                      data-lenis-prevent
                      className={`fixed left-0 right-0 top-full transition-all duration-300 origin-top ${fleetDropdownOpen
                        ? "opacity-100 translate-y-0 pointer-events-auto"
                        : "opacity-0 -translate-y-3 pointer-events-none"
                        }`}
                    >
                      <div className="bg-black border-t border-white/10 shadow-2xl px-6 py-6">
                        <div className="max-w-[1400px] mx-auto">
                          <p className="text-[10px] uppercase tracking-[0.25em] text-gray-500 font-bold mb-4">Browse by Area</p>
                          <div className="grid grid-cols-5 gap-3">
                            {cities.map((city) => (
                              <button
                                key={city.value}
                                onClick={() => handleCityClick(city.value)}
                                className="group relative h-36 overflow-hidden rounded-sm text-left focus:outline-none"
                              >
                                {/* BG image */}
                                <img
                                  src={city.image}
                                  alt={city.label}
                                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                                {/* Dark overlay */}
                                <div className="absolute inset-0 bg-black/50 group-hover:bg-black/30 transition-colors duration-300" />
                                {/* Border highlight on hover */}
                                <div className="absolute inset-0 border border-white/0 group-hover:border-white/60 transition-all duration-300" />
                                {/* Text */}
                                <div className="absolute bottom-0 left-0 right-0 p-3">
                                  <p className="text-white font-extrabold text-sm uppercase tracking-widest leading-tight drop-shadow-lg">
                                    {city.label}
                                  </p>
                                  <p className="text-white/60 text-[10px] tracking-wider mt-0.5">{city.count}</p>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    key={link.name}
                    onClick={() => handleNavClick(link)}
                    className="text-white hover:text-gray-300 font-bold font-onest text-xs xl:text-sm tracking-wider uppercase transition-colors py-4 whitespace-nowrap"
                  >
                    {link.name}
                  </button>
                )
              )}
            </nav>
          </div>

          {/* CTA Button */}
          <div className="hidden lg:flex items-center px-4">
            <button
              onClick={() => window.open(BOOKING_URL, "_blank", "noopener,noreferrer")}
              className={`cta-btn py-3 px-8 uppercase transition-all duration-[250ms] flex items-center justify-center whitespace-nowrap rounded-sm ${
                isTransparent
                  ? "bg-transparent border border-white/70 hover:bg-white/10 text-white"
                  : "bg-[#b3122e] hover:bg-[#8e0e24] border border-[#b3122e] text-white shadow-md"
              }`}
            >
              Book Now
            </button>
          </div>

          {/* Mobile Menu Button with Animated Hamburger & Dot */}
          <div className="lg:hidden flex-1 flex justify-end items-center px-2 sm:px-4">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-white hover:bg-white/10 active:scale-90 min-h-[48px] px-3 rounded-md flex items-center justify-center transition-all duration-200 focus:outline-none"
              aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            >
              {/* Morphing Hamburger Bars */}
              <div className="relative w-5 h-4 flex flex-col justify-between">
                <span
                  className={`block h-0.5 w-5 bg-white rounded-full transition-all duration-300 ease-in-out origin-center ${
                    isOpen ? "rotate-45 translate-y-[7px] bg-[#b3122e]" : ""
                  }`}
                />
                <span
                  className={`block h-0.5 w-3.5 ml-auto bg-white rounded-full transition-all duration-200 ease-in-out ${
                    isOpen ? "opacity-0 -translate-x-2" : "opacity-100"
                  }`}
                />
                <span
                  className={`block h-0.5 w-5 bg-white rounded-full transition-all duration-300 ease-in-out origin-center ${
                    isOpen ? "-rotate-45 -translate-y-[7px] bg-[#b3122e]" : ""
                  }`}
                />
              </div>
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Overlay with Smooth Slide & Fade Transition */}
      <div
        data-lenis-prevent
        className={`fixed inset-0 bg-black z-[999] lg:hidden flex flex-col h-[100dvh] w-screen transition-all duration-300 ease-out ${
          isOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-4 pointer-events-none"
        }`}
        style={{ top: 0 }}
      >
        {/* Close bar at top — matches 88px header height */}
        <div className="bg-black border-b border-white/10 flex items-center justify-between px-6 h-[88px] flex-shrink-0">
          <img
            src="/images/logo-transparent.png"
            alt="Smoove Luxury Transportation"
            className="h-16 w-auto object-contain bg-transparent"
          />
          <button
            onClick={() => setIsOpen(false)}
            className="text-white hover:bg-white/10 active:scale-90 w-12 h-12 min-h-[48px] min-w-[48px] flex items-center justify-center rounded-md transition-all duration-200"
            aria-label="Close navigation menu"
          >
            <div className="relative w-5 h-4 flex flex-col justify-between">
              <span className="block h-0.5 w-5 bg-[#b3122e] rounded-full rotate-45 translate-y-[7px]" />
              <span className="block h-0.5 w-5 bg-[#b3122e] rounded-full -rotate-45 -translate-y-[7px]" />
            </div>
          </button>
        </div>

          {/* Nav links */}
          <div data-lenis-prevent className="flex-1 overflow-y-auto bg-black px-6 pt-6 pb-32">
            <div className="space-y-1">
              {navLinks.map((link) => (
                <div key={link.name}>
                  <button
                    onClick={() => handleNavClick(link)}
                    className="flex items-center w-full text-left text-xl font-bold text-white border-b border-white/10 min-h-[48px] py-4 uppercase tracking-wide hover:text-gray-300 transition-colors"
                  >
                    {link.name}
                  </button>
                  {/* Mobile city sub-links */}
                  {link.hasDropdown && (
                    <div className="pl-4 py-3 space-y-2 border-b border-white/10">
                      {cities.map((city) => (
                        <button
                          key={city.value}
                          onClick={() => { setIsOpen(false); handleCityClick(city.value); }}
                          className="flex items-center justify-between w-full min-h-[44px] text-sm text-gray-400 hover:text-white transition-colors py-2.5"
                        >
                          <span className="uppercase tracking-wider font-semibold">{city.label}</span>
                          <span className="text-gray-600 text-xs">{city.count}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-8">
              <Button
                className="cta-btn w-full bg-[#b3122e] text-white min-h-[48px] py-4 uppercase rounded-none hover:bg-[#8e0e24]"
                onClick={() => window.open(BOOKING_URL, "_blank", "noopener,noreferrer")}
              >
                Book Now
              </Button>
            </div>
          </div>
        </div>
      </header>
  );
};

export default Header;