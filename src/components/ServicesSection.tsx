import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { BOOKING_URL } from "@/data/fleet";
import ScrollFade from "@/components/ScrollFade";

interface ServiceTag {
  label: string;
  isPrice?: boolean;
}

interface EditorialServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
  tags: ServiceTag[];
  image: string;
  imageAlt: string;
  imagePosition?: string;
  /** On desktop click: "#section-id" scrolls to section, otherwise opens external booking URL */
  href: string;
  external: boolean;
  /** Mobile "Book" CTA behavior */
  mobileBookAction: "external" | "contact-private-jet";
}

const EDITORIAL_SERVICES: EditorialServiceItem[] = [
  {
    id: "premium-chauffeur",
    number: "01",
    title: "Premium chauffeur",
    description:
      "Dedicated chauffeurs in Escalades, Maybachs, Rolls-Royces and Sprinters.",
    tags: [
      { label: "Tri-State · Atlanta · Miami" },
      { label: "From $90/hr", isPrice: true },
      { label: "3–4 hr min" },
    ],
    image: "/about/door.webp",
    imageAlt: "Chauffeur opening luxury vehicle door at night",
    imagePosition: "55% 50%",
    href: "#fleet",
    external: false,
    mobileBookAction: "external",
  },
  {
    id: "airport-transfers",
    number: "02",
    title: "Airport transfers",
    description:
      "Private airport pickups and drop-offs across our SUV, sedan and Sprinter fleet.",
    tags: [
      { label: "Tri-State · Atlanta · Miami" },
      { label: "All 50 states" },
    ],
    image: "/images/escalade-galaxy-roof.jpg",
    imageAlt: "Chauffeured Escalade starlight interior for airport transfers",
    imagePosition: "55% 50%",
    href: BOOKING_URL,
    external: true,
    mobileBookAction: "external",
  },
  {
    id: "events-nightlife",
    number: "03",
    title: "Events & nightlife",
    description:
      "Starlight SUVs, Maybachs and executive Sprinters for nights out and events.",
    tags: [
      { label: "Tri-State · Atlanta · Miami" },
      { label: "From $90/hr", isPrice: true },
    ],
    image: "/images/services/vip service.jpg",
    imageAlt: "Starlight VIP cabin prepared for events and nightlife",
    imagePosition: "50% 45%",
    href: BOOKING_URL,
    external: true,
    mobileBookAction: "external",
  },
  {
    id: "prom-special-occasions",
    number: "04",
    title: "Prom & special occasions",
    description:
      "Hourly chauffeured arrivals in our Escalades, Maybachs, Rolls-Royces and Sprinters.",
    tags: [
      { label: "Tri-State · Atlanta · Miami" },
      { label: "From $90/hr", isPrice: true },
    ],
    image: "/images/photoshoots/6.jpg",
    imageAlt: "Evening special occasion arrival with white Maybach",
    imagePosition: "50% 25%",
    href: BOOKING_URL,
    external: true,
    mobileBookAction: "external",
  },
  {
    id: "photoshoots",
    number: "05",
    title: "Photoshoots",
    description:
      "Luxury vehicle staging for shoots — bring your photographer, or book the Atlanta package.",
    tags: [
      { label: "All states" },
      { label: "From $120/hr", isPrice: true },
    ],
    image: "/images/photoshoots/1.jpg",
    imageAlt: "Editorial photoshoot staged with black Maybach",
    imagePosition: "50% 30%",
    href: "#photoshoots",
    external: false,
    mobileBookAction: "external",
  },
  {
    id: "miami-birthday-packages",
    number: "06",
    title: "Miami birthday packages",
    description:
      "1 hr celebration packages in Miami: Basic $350, Regular $400, Luxury Black Truck $500.",
    tags: [
      { label: "Miami" },
      { label: "From $350", isPrice: true },
      { label: "1 hr" },
    ],
    image: "/images/services/events.jpg",
    imageAlt: "Miami birthday celebration roses and balloons inside black SUV",
    imagePosition: "50% 50%",
    href: BOOKING_URL,
    external: true,
    mobileBookAction: "external",
  },
  {
    id: "private-jet",
    number: "07",
    title: "Private jet",
    description:
      "Private jet and airport transfers across all 50 states, with international on request.",
    tags: [
      { label: "All 50 states" },
      { label: "Rate on request", isPrice: true },
    ],
    image: "/images/jet-section.png",
    imageAlt: "Private jet parked on tarmac ready for chauffeur transfer",
    imagePosition: "45% 55%",
    href: "#private-jet",
    external: false,
    mobileBookAction: "contact-private-jet",
  },
];

const PREVIEW_WIDTH = 220;
const PREVIEW_HEIGHT = 280;
const LERP_FACTOR = 0.11;

const scrollToSectionById = (id: string, prefillService?: string) => {
  if (prefillService) {
    window.dispatchEvent(
      new CustomEvent("smoove:prefill-contact", {
        detail: { service: prefillService },
      })
    );
  }
  const el = document.getElementById(id);
  if (!el) return;
  const header = document.querySelector("header");
  const headerHeight = header ? header.getBoundingClientRect().height : 80;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (window.lenis && !reduced) {
    window.lenis.scrollTo(el, { offset: -headerHeight, duration: 1.4 });
  } else {
    const top = el.getBoundingClientRect().top + window.pageYOffset - headerHeight;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }
};

const clampPreviewPosition = (clientX: number, clientY: number) => {
  const margin = 16;
  const topSafe = 104;
  const preferredX = clientX + 28;
  const maxX = Math.max(margin, window.innerWidth - PREVIEW_WIDTH - margin);
  const x =
    preferredX > maxX
      ? Math.max(margin, clientX - PREVIEW_WIDTH - 28)
      : Math.max(margin, preferredX);
  const maxY = Math.max(topSafe, window.innerHeight - PREVIEW_HEIGHT - margin);
  const y = Math.min(maxY, Math.max(topSafe, clientY - PREVIEW_HEIGHT / 2));
  return { x, y };
};

const ServicesSection = () => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  const [isHoverDesktop, setIsHoverDesktop] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)").matches;
  });

  // Desktop hover/focus state
  const [activeDesktopIndex, setActiveDesktopIndex] = useState<number | null>(null);
  const [displayDesktopIndex, setDisplayDesktopIndex] = useState<number | null>(null);
  const [sectionNearViewport, setSectionNearViewport] = useState(false);
  const [decodedImages, setDecodedImages] = useState<Record<string, boolean>>({});

  // Mobile accordion state (one row open at a time)
  const [openMobileId, setOpenMobileId] = useState<string | null>(null);
  const [openedMobileIds, setOpenedMobileIds] = useState<Record<string, boolean>>({});

  // Refs for GPU-accelerated cursor-follow loop (no React re-renders per mousemove)
  const sectionRef = useRef<HTMLElement>(null);
  const listContainerRef = useRef<HTMLDivElement>(null);
  const previewWrapRef = useRef<HTMLDivElement>(null);
  const targetPosRef = useRef({ x: 0, y: 0 });
  const currentPosRef = useRef({ x: 0, y: 0 });
  const lastPointerYRef = useRef<number | null>(null);
  const isTrackingRef = useRef(false);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopMq = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)");

    const updateMotion = () => setPrefersReducedMotion(motionMq.matches);
    const updateDesktop = () => setIsHoverDesktop(desktopMq.matches);

    updateMotion();
    updateDesktop();

    motionMq.addEventListener("change", updateMotion);
    desktopMq.addEventListener("change", updateDesktop);

    return () => {
      motionMq.removeEventListener("change", updateMotion);
      desktopMq.removeEventListener("change", updateDesktop);
    };
  }, []);

  // Lazy pre-warm preview images only when the section approaches the viewport
  useEffect(() => {
    if (typeof window === "undefined" || sectionNearViewport) return;
    const node = sectionRef.current;
    if (!node) return;

    if (!("IntersectionObserver" in window)) {
      setSectionNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSectionNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [sectionNearViewport]);

  // Pre-decode preview images asynchronously once section nears viewport (zero upfront load, zero hover pop-in)
  useEffect(() => {
    if (!sectionNearViewport || !isHoverDesktop || prefersReducedMotion) return;
    let cancelled = false;

    EDITORIAL_SERVICES.forEach((service) => {
      const preloader = new Image();
      preloader.decoding = "async";
      preloader.src = service.image;

      const finish = () => {
        if (!cancelled) {
          setDecodedImages((prev) => (prev[service.id] ? prev : { ...prev, [service.id]: true }));
        }
      };

      if (typeof preloader.decode === "function") {
        preloader.decode().then(finish).catch(() => {
          if (preloader.complete) finish();
        });
      } else {
        preloader.onload = finish;
      }
    });

    return () => {
      cancelled = true;
    };
  }, [sectionNearViewport, isHoverDesktop, prefersReducedMotion]);

  const stopAnimationLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const startAnimationLoop = useCallback(() => {
    if (rafIdRef.current !== null) return;

    const step = () => {
      const target = targetPosRef.current;
      const current = currentPosRef.current;

      const dx = target.x - current.x;
      const dy = target.y - current.y;

      current.x += dx * LERP_FACTOR;
      current.y += dy * LERP_FACTOR;

      if (previewWrapRef.current) {
        previewWrapRef.current.style.transform = `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0)`;
      }

      const settled = Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25;
      if (!isTrackingRef.current && settled) {
        rafIdRef.current = null;
        return;
      }

      rafIdRef.current = window.requestAnimationFrame(step);
    };

    rafIdRef.current = window.requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !isHoverDesktop) {
      isTrackingRef.current = false;
      stopAnimationLoop();
      setActiveDesktopIndex(null);
    }
    return () => {
      stopAnimationLoop();
    };
  }, [prefersReducedMotion, isHoverDesktop, stopAnimationLoop]);

  // Clear preview if window loses focus
  useEffect(() => {
    const handleBlur = () => {
      isTrackingRef.current = false;
      setActiveDesktopIndex(null);
    };
    window.addEventListener("blur", handleBlur);
    return () => window.removeEventListener("blur", handleBlur);
  }, []);

  // Hide floating preview if page scrolls the list away from the cursor
  useEffect(() => {
    if (activeDesktopIndex === null) return;
    const handleScroll = () => {
      const container = listContainerRef.current;
      const pointerY = lastPointerYRef.current;
      if (!container || pointerY === null) return;
      const rect = container.getBoundingClientRect();
      if (pointerY < rect.top || pointerY > rect.bottom) {
        isTrackingRef.current = false;
        setActiveDesktopIndex(null);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [activeDesktopIndex]);

  const markImageDecoded = useCallback((id: string) => {
    setDecodedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  const handleRowPointerEnter = (
    index: number,
    e: React.MouseEvent<HTMLAnchorElement>
  ) => {
    if (prefersReducedMotion || !isHoverDesktop) return;

    if (!sectionNearViewport) setSectionNearViewport(true);
    lastPointerYRef.current = e.clientY;

    const nextPos = clampPreviewPosition(e.clientX, e.clientY);
    if (!isTrackingRef.current) {
      // Snap initial position near cursor so card doesn't fly in from (0,0)
      currentPosRef.current = { x: nextPos.x, y: nextPos.y };
      if (previewWrapRef.current) {
        previewWrapRef.current.style.transform = `translate3d(${nextPos.x.toFixed(2)}px, ${nextPos.y.toFixed(2)}px, 0)`;
      }
    }

    targetPosRef.current = nextPos;
    isTrackingRef.current = true;
    setActiveDesktopIndex(index);
    setDisplayDesktopIndex(index);
    startAnimationLoop();
  };

  const handleListMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !isHoverDesktop || !isTrackingRef.current) return;
    lastPointerYRef.current = e.clientY;
    targetPosRef.current = clampPreviewPosition(e.clientX, e.clientY);
    startAnimationLoop();
  };

  const handleListMouseLeave = () => {
    isTrackingRef.current = false;
    lastPointerYRef.current = null;
    setActiveDesktopIndex(null);
  };

  const handleRowFocus = (
    index: number,
    e: React.FocusEvent<HTMLAnchorElement>
  ) => {
    if (prefersReducedMotion || !isHoverDesktop) return;
    if (!sectionNearViewport) setSectionNearViewport(true);
    // Anchor preview neatly beside the focused row for keyboard navigation
    const rect = e.currentTarget.getBoundingClientRect();
    lastPointerYRef.current = rect.top + rect.height / 2;
    const anchorPos = clampPreviewPosition(
      rect.left + rect.width * 0.62,
      rect.top + rect.height / 2
    );
    if (!isTrackingRef.current) {
      currentPosRef.current = anchorPos;
      if (previewWrapRef.current) {
        previewWrapRef.current.style.transform = `translate3d(${anchorPos.x.toFixed(2)}px, ${anchorPos.y.toFixed(2)}px, 0)`;
      }
    }
    targetPosRef.current = anchorPos;
    isTrackingRef.current = true;
    setActiveDesktopIndex(index);
    setDisplayDesktopIndex(index);
    startAnimationLoop();
  };

  const handleListBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      isTrackingRef.current = false;
      lastPointerYRef.current = null;
      setActiveDesktopIndex(null);
    }
  };

  const handleDesktopLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    service: EditorialServiceItem
  ) => {
    if (!service.external && service.href.startsWith("#")) {
      e.preventDefault();
      isTrackingRef.current = false;
      lastPointerYRef.current = null;
      setActiveDesktopIndex(null);
      scrollToSectionById(service.href.slice(1));
    }
  };

  const handleToggleMobileRow = (id: string) => {
    setOpenMobileId((prev) => {
      const next = prev === id ? null : id;
      if (next) {
        setOpenedMobileIds((opened) => (opened[next] ? opened : { ...opened, [next]: true }));
      }
      return next;
    });
  };

  const showFloatingPreview = isHoverDesktop && !prefersReducedMotion;
  const isPreviewVisible = showFloatingPreview && activeDesktopIndex !== null;

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="services-heading"
      className="relative py-20 md:py-28 w-full max-w-full bg-black text-white overflow-x-hidden border-b border-white/10"
    >
      <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Section Header (matches NationwideCoverage heading scale) */}
        <ScrollFade delayMs={0} durationMs={650} distancePx={24} className="text-center mb-12 md:mb-14">
          <h2
            id="services-heading"
            className="font-heading uppercase text-white text-5xl sm:text-6xl md:text-7xl lg:text-[84px] leading-[0.95] tracking-[-0.02em]"
          >
            OUR SERVICES.
          </h2>
        </ScrollFade>

        {/* DESKTOP EDITORIAL LIST (Hover devices >= 768px) */}
        {isHoverDesktop ? (
          <div
            ref={listContainerRef}
            onMouseMove={handleListMouseMove}
            onMouseLeave={handleListMouseLeave}
            onBlur={handleListBlur}
            className="border-t border-b border-white/[0.14]"
          >
            <ol className="divide-y divide-white/[0.14]">
              {EDITORIAL_SERVICES.map((service, index) => {
                const isActive = activeDesktopIndex === index;
                const isHighlighted =
                  activeDesktopIndex !== null ? isActive : index === 0;
                return (
                  <ScrollFade
                    key={service.id}
                    as="li"
                    delayMs={index * 65}
                    durationMs={600}
                    distancePx={24}
                    className="relative"
                  >
                    <a
                      href={service.href}
                      target={service.external ? "_blank" : undefined}
                      rel={service.external ? "noopener noreferrer" : undefined}
                      onMouseEnter={(e) => handleRowPointerEnter(index, e)}
                      onFocus={(e) => handleRowFocus(index, e)}
                      onClick={(e) => handleDesktopLinkClick(e, service)}
                      className="group relative flex items-center gap-6 lg:gap-10 py-7 lg:py-8 px-4 sm:px-6 -mx-4 sm:-mx-6 overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80"
                    >
                      {/* Smooth Crimson Background Reveal Layer */}
                      <span
                        aria-hidden="true"
                        style={{
                          transition:
                            "transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms cubic-bezier(0.22, 1, 0.36, 1)",
                        }}
                        className={`pointer-events-none absolute inset-0 z-0 bg-[#b3122e] origin-bottom will-change-[transform,opacity] ${
                          isHighlighted
                            ? "scale-y-100 opacity-100"
                            : "scale-y-0 opacity-0 group-hover:scale-y-100 group-hover:opacity-100 group-focus-visible:scale-y-100 group-focus-visible:opacity-100"
                        }`}
                      />

                      {/* Index Number */}
                      <span
                        className={`relative z-10 inline-flex items-center justify-center w-9 h-7 lg:w-11 lg:h-8 rounded-sm shrink-0 self-start mt-1 font-mono text-xs lg:text-sm tracking-[0.12em] leading-none transition-colors duration-500 ${
                          isHighlighted
                            ? "bg-white text-[#b3122e]"
                            : "bg-[#b3122e] text-white group-hover:bg-white group-hover:text-[#b3122e] group-focus-visible:bg-white group-focus-visible:text-[#b3122e]"
                        }`}
                      >
                        {service.number}
                      </span>

                      {/* Main Content: Title, 1-line description (md), and Tags */}
                      <div className="relative z-10 flex-1 min-w-0">
                        <h3
                          style={{
                            transition:
                              "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
                          }}
                          className={`font-heading uppercase text-white text-3xl md:text-4xl lg:text-[46px] xl:text-[52px] leading-[0.98] tracking-[-0.01em] origin-left will-change-transform ${
                            isActive
                              ? "translate-x-2 -skew-x-12"
                              : "translate-x-0 skew-x-0 group-hover:translate-x-2 group-hover:-skew-x-12 group-focus-visible:translate-x-2 group-focus-visible:-skew-x-12"
                          }`}
                        >
                          {service.title}
                        </h3>

                        {/* 1-line description on medium viewports */}
                        <p
                          className={`lg:hidden font-sans text-sm transition-colors duration-500 mt-2 leading-snug ${
                            isHighlighted
                              ? "text-white/90"
                              : "text-zinc-400 group-hover:text-white/90 group-focus-visible:text-white/90"
                          }`}
                        >
                          {service.description}
                        </p>

                        {/* Editorial Pill Tags */}
                        <div className="flex flex-wrap items-center gap-2 mt-3.5">
                          {service.tags.map((tag) => (
                            <span
                              key={tag.label}
                              className={`inline-flex items-center px-3 py-1 rounded-full border text-[11px] font-mono uppercase tracking-[0.12em] transition-colors duration-500 ${
                                tag.isPrice
                                  ? isHighlighted
                                    ? "border-white/75 bg-white/15 text-white"
                                    : "border-white/25 bg-white/[0.05] text-white group-hover:border-white/75 group-hover:bg-white/15 group-focus-visible:border-white/75 group-focus-visible:bg-white/15"
                                  : isHighlighted
                                    ? "border-white/40 bg-black/15 text-white"
                                    : "border-white/15 bg-white/[0.02] text-zinc-300 group-hover:border-white/40 group-hover:bg-black/15 group-hover:text-white group-focus-visible:border-white/40 group-focus-visible:bg-black/15 group-focus-visible:text-white"
                              }`}
                            >
                              {tag.label}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* 1-line Description column on large viewports */}
                      <p
                        className={`relative z-10 hidden lg:block w-[290px] xl:w-[360px] shrink-0 font-sans text-sm transition-colors duration-500 leading-relaxed ${
                          isHighlighted
                            ? "text-white/90"
                            : "text-zinc-400 group-hover:text-white/90 group-focus-visible:text-white/90"
                        }`}
                      >
                        {service.description}
                      </p>

                      {/* Static Inline Thumbnail when prefers-reduced-motion is active */}
                      {prefersReducedMotion && (
                        <div className="relative z-10 w-[104px] h-[132px] shrink-0 rounded-lg overflow-hidden bg-neutral-900 border border-white/20">
                          <img
                            src={service.image}
                            alt={service.imageAlt}
                            loading="lazy"
                            decoding="async"
                            style={
                              service.imagePosition
                                ? { objectPosition: service.imagePosition }
                                : undefined
                            }
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      {/* Right Circular Arrow Indicator */}
                      <span
                        aria-hidden="true"
                        className={`relative z-10 w-11 h-11 lg:w-12 lg:h-12 rounded-full border flex items-center justify-center shrink-0 transition-all duration-500 ${
                          isHighlighted
                            ? "border-white bg-white text-[#b3122e]"
                            : "border-white/20 text-zinc-300 group-hover:border-white group-hover:bg-white group-hover:text-[#b3122e] group-focus-visible:border-white group-focus-visible:bg-white group-focus-visible:text-[#b3122e]"
                        }`}
                      >
                        <ArrowUpRight
                          className={`w-4 h-4 lg:w-5 lg:h-5 transition-transform duration-500 ${
                            isHighlighted
                              ? "rotate-45"
                              : "group-hover:rotate-45 group-focus-visible:rotate-45"
                          }`}
                        />
                      </span>
                    </a>
                  </ScrollFade>
                );
              })}
            </ol>
          </div>
        ) : (
          /* MOBILE / NO-HOVER TAP-TO-EXPAND ACCORDION (one row open at a time) */
          <div className="border-t border-b border-white/[0.14]">
            <ol className="divide-y divide-white/[0.14]">
              {EDITORIAL_SERVICES.map((service, index) => {
                const isOpen = openMobileId === service.id;
                const isDecoded = Boolean(decodedImages[service.id]);
                const panelId = `service-panel-${service.id}`;
                const triggerId = `service-trigger-${service.id}`;

                return (
                  <ScrollFade
                    key={service.id}
                    as="li"
                    delayMs={(index % 2) * 45}
                    durationMs={550}
                    distancePx={20}
                    className="relative"
                  >
                    <div className="relative bg-black">
                      {/* 3px red left bar shown when row is open */}
                      <span
                        aria-hidden="true"
                        style={{
                          transition:
                            "transform 250ms ease-out, opacity 250ms ease-out",
                        }}
                        className={`pointer-events-none absolute top-0 bottom-0 left-0 w-[3px] bg-[#b3122e] origin-top ${
                          isOpen
                            ? "scale-y-100 opacity-100"
                            : "scale-y-0 opacity-0"
                        }`}
                      />

                      <button
                        id={triggerId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => handleToggleMobileRow(service.id)}
                        className="w-full text-left py-6 pl-4 pr-2 font-normal tracking-normal leading-normal flex items-start justify-between gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#b3122e]"
                      >
                        <div className="flex items-start gap-3.5 min-w-0 flex-1">
                          <span
                            className="inline-flex items-center justify-center w-8 h-6 rounded-sm bg-[#b3122e] text-white font-mono font-normal leading-none text-[11px] tracking-[0.12em] mt-1 shrink-0"
                          >
                            {service.number}
                          </span>

                          <div className="min-w-0 flex-1">
                            <span className="block font-heading uppercase text-white text-[28px] sm:text-3xl leading-[1.02] tracking-[-0.01em] font-normal">
                              {service.title}
                            </span>

                            <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                              {service.tags.map((tag) => (
                                <span
                                  key={tag.label}
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[10px] font-mono font-normal leading-normal uppercase tracking-[0.11em] transition-colors duration-200 ${
                                    tag.isPrice
                                      ? isOpen
                                        ? "border-[#b3122e]/70 bg-[#b3122e]/15 text-white"
                                        : "border-white/25 bg-white/[0.05] text-white"
                                      : "border-white/15 bg-white/[0.02] text-zinc-300"
                                  }`}
                                >
                                  {tag.label}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-200 ${
                            isOpen
                              ? "border-[#b3122e] bg-[#b3122e] text-white"
                              : "border-white/20 text-zinc-300"
                          }`}
                        >
                          <ArrowUpRight
                            style={{
                              transition: "transform 250ms ease-out",
                            }}
                            className={`w-4 h-4 ${
                              isOpen ? "-rotate-45" : "rotate-0"
                            }`}
                          />
                        </span>
                      </button>

                      {/* Expandable Panel (smooth 250ms open/collapse) */}
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        aria-hidden={!isOpen}
                        className="grid transition-[grid-template-rows,opacity] ease-out"
                        style={{
                          gridTemplateRows: isOpen ? "1fr" : "0fr",
                          opacity: isOpen ? 1 : 0,
                          transitionDuration: "250ms",
                        }}
                      >
                        <div className="overflow-hidden">
                          <div className="pl-11 pr-2 pb-6 pt-1 space-y-4">
                            <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-neutral-900 border border-white/15">
                              {(isOpen || openedMobileIds[service.id]) && (
                                <img
                                  ref={(el) => {
                                    if (el && el.complete && el.naturalWidth > 0 && !isDecoded) {
                                      markImageDecoded(service.id);
                                    }
                                  }}
                                  src={service.image}
                                  alt={service.imageAlt}
                                  loading="lazy"
                                  decoding="async"
                                  onLoad={() => markImageDecoded(service.id)}
                                  style={{
                                    ...(service.imagePosition
                                      ? { objectPosition: service.imagePosition }
                                      : {}),
                                    transitionTimingFunction:
                                      "cubic-bezier(0.16, 1, 0.3, 1)",
                                  }}
                                  className={`w-full h-full object-cover transition-[opacity,transform] duration-500 ${
                                    isDecoded
                                      ? "opacity-100 scale-100"
                                      : "opacity-0 scale-[1.04]"
                                  }`}
                                />
                              )}
                            </div>

                            <p className="font-sans text-sm text-zinc-300 leading-relaxed">
                              {service.description}
                            </p>

                            <div className="pt-1">
                              {service.mobileBookAction === "contact-private-jet" ? (
                                <button
                                  type="button"
                                  tabIndex={isOpen ? 0 : -1}
                                  onClick={() =>
                                    scrollToSectionById("contact", "Private jet")
                                  }
                                  className="cta-btn inline-flex items-center justify-center gap-2 min-h-[46px] px-7 py-3 bg-[#b3122e] hover:bg-[#8e0e24] text-white uppercase rounded-sm transition-colors duration-200"
                                >
                                  <span>Book</span>
                                  <ArrowUpRight className="w-4 h-4" />
                                </button>
                              ) : (
                                <a
                                  href={BOOKING_URL}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  tabIndex={isOpen ? 0 : -1}
                                  className="cta-btn inline-flex items-center justify-center gap-2 min-h-[46px] px-7 py-3 bg-[#b3122e] hover:bg-[#8e0e24] text-white uppercase rounded-sm transition-colors duration-200"
                                >
                                  <span>Book</span>
                                  <ArrowUpRight className="w-4 h-4" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </ScrollFade>
                );
              })}
            </ol>
          </div>
        )}

        {/* Bottom Outline CTA */}
        <ScrollFade delayMs={100} durationMs={600} distancePx={20} className="mt-12 flex justify-center">
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-btn min-h-[48px] px-8 py-3.5 bg-transparent text-white uppercase rounded-sm border border-white/70 hover:bg-white/10 transition-all duration-300 inline-flex items-center justify-center gap-2"
          >
            <span>VIEW ALL PACKAGES</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </ScrollFade>
      </div>

      {/* DESKTOP FLOATING CURSOR-FOLLOW IMAGE REVEAL (220x280, pure CSS transforms) */}
      {showFloatingPreview && (
        <div
          ref={previewWrapRef}
          aria-hidden="true"
          className="fixed top-0 left-0 z-40 pointer-events-none will-change-transform"
          style={{
            width: `${PREVIEW_WIDTH}px`,
            height: `${PREVIEW_HEIGHT}px`,
            transform: "translate3d(-9999px, -9999px, 0)",
          }}
        >
          <div
            style={{
              transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
            }}
            className={`relative w-full h-full rounded-xl overflow-hidden bg-neutral-950 border border-white/20 shadow-[0_24px_60px_rgba(0,0,0,0.78)] transition-[opacity,transform] duration-300 ${
              isPreviewVisible
                ? "opacity-100 scale-100"
                : "opacity-0 scale-[0.92]"
            }`}
          >
            {sectionNearViewport &&
              EDITORIAL_SERVICES.map((service, index) => {
                const isCurrent = displayDesktopIndex === index;
                const isDecoded = Boolean(decodedImages[service.id]);
                return (
                  <img
                    key={service.id}
                    ref={(el) => {
                      if (el && el.complete && el.naturalWidth > 0 && !isDecoded) {
                        markImageDecoded(service.id);
                      }
                    }}
                    src={service.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onLoad={() => markImageDecoded(service.id)}
                    style={{
                      ...(service.imagePosition
                        ? { objectPosition: service.imagePosition }
                        : {}),
                      transitionTimingFunction:
                        "cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                    className={`absolute inset-0 w-full h-full object-cover will-change-[opacity,transform] transition-[opacity,transform] duration-500 ${
                      isCurrent && isDecoded
                        ? "opacity-100 scale-100"
                        : "opacity-0 scale-[1.06]"
                    }`}
                  />
                );
              })}
            {/* Subtle edge vignette for polish on dark theme */}
            <div
              className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-white/15 rounded-xl"
              style={{
                background:
                  "linear-gradient(to top, rgba(7,7,10,0.45) 0%, rgba(7,7,10,0) 35%)",
              }}
            />
          </div>
        </div>
      )}
    </section>
  );
};

export default ServicesSection;
