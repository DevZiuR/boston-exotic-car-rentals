import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Car as CarIcon, MapPin } from "lucide-react";
import { BOOKING_URL, type Car } from "@/data/fleet";

interface FleetCardProps {
  car: Car;
  /** Position within the current visible grid */
  index: number;
  /** Number of columns in current viewport (1 mobile, 2 tablet, 3 desktop) */
  columns: number;
  /** True after user switches filter tabs so cards cross-fade and re-stagger quickly (~300ms) */
  isTabSwitch?: boolean;
  /** Show top-left city badge inside the photo (used on /fleet page) */
  showPhotoBadge?: boolean;
  /** Show subtle eyebrow location label above title (used on home #fleet section) */
  showLocationEyebrow?: boolean;
}

const renderPrice = (car: Car) => {
  const isFrom = car.priceDisplay.startsWith("From ");
  const hasHourly = car.priceDisplay.endsWith("/hr");
  const amount =
    car.price || car.priceDisplay.replace(/^From\s+/, "").replace(/\/hr$/, "");

  return (
    <div className="font-sans leading-none flex items-baseline gap-1">
      {isFrom && (
        <span className="text-xs text-zinc-300 font-medium">From</span>
      )}
      <span className="text-[19px] sm:text-xl font-bold tracking-[-0.01em] text-white">
        {amount}
      </span>
      {hasHourly && (
        <span className="text-xs text-zinc-300 font-medium">/hr</span>
      )}
    </div>
  );
};

const FleetCard = ({
  car,
  index,
  columns,
  isTabSwitch = false,
  showPhotoBadge = false,
  showLocationEyebrow = true,
}: FleetCardProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  // Compute per-row stagger: ~80ms between cards in same row on desktop/tablet, lighter on mobile
  const rowIndex = columns > 1 ? index % columns : index % 2;
  const staggerMs = isTabSwitch
    ? columns > 1
      ? rowIndex * 50
      : rowIndex * 25
    : columns > 1
      ? rowIndex * 80
      : rowIndex * 40;

  const revealDurationMs = isTabSwitch ? 300 : 600;

  useEffect(() => {
    const node = wrapperRef.current;
    if (!node) return;

    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    let rafId: number | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          // Ensure initial hidden state paints before transitioning in on tab switches
          rafId = window.requestAnimationFrame(() => {
            setIsVisible(true);
          });
          observer.disconnect();
        }
      },
      {
        threshold: 0.06,
        rootMargin: "0px 0px -24px 0px",
      }
    );

    observer.observe(node);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  const bookingHref = car.bookingUrl || BOOKING_URL;
  const locationText =
    car.locationLabel ??
    (car.location === "Tri-State" ? "Tri-State · NYC, NJ, PA, CT" : car.location);

  return (
    <div
      ref={wrapperRef}
      data-body-style={car.bodyStyle.toLowerCase()}
      className={`fleet-card-reveal h-full min-w-0 max-w-full ${isVisible ? "is-visible" : ""} ${
        isTabSwitch ? "is-tab-switch" : ""
      }`}
      style={{
        transitionDuration: `${revealDurationMs}ms`,
        transitionDelay: isVisible ? `${staggerMs}ms` : "0ms",
      }}
    >
      <article className="fleet-card relative flex flex-col text-left w-full bg-[#161616] border border-neutral-800 rounded-2xl overflow-hidden h-full cursor-pointer">
        {/* Stretched link so the whole card is clickable without nesting interactive elements */}
        <a
          href={bookingHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Reserve ${car.title}`}
          tabIndex={-1}
          className="absolute inset-0 z-[1] rounded-2xl"
        />

        {/* 4:3 Photo Ratio Container */}
        <div className="relative w-full aspect-[4/3] overflow-hidden bg-neutral-900">
          {car.image ? (
            <div
              className={`fleet-card-photo-settle w-full h-full ${
                isVisible ? "is-visible" : ""
              }`}
              style={{
                transitionDelay: isVisible ? `${staggerMs}ms` : "0ms",
              }}
            >
              <img
                src={car.image}
                alt={car.title}
                loading="lazy"
                decoding="async"
                style={
                  car.imagePosition
                    ? { objectPosition: car.imagePosition }
                    : undefined
                }
                onError={(e) => {
                  if (car.fallbackImage) {
                    (e.target as HTMLImageElement).src = car.fallbackImage;
                  }
                }}
                className="fleet-card-img w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-neutral-900 text-neutral-500">
              <CarIcon className="w-10 h-10 mb-2 stroke-[1.5] text-neutral-500" />
              <span className="text-[11px] uppercase tracking-widest font-mono text-neutral-500">
                Photo Coming Soon
              </span>
            </div>
          )}

          {showPhotoBadge && (
            <div className="pointer-events-none absolute top-3.5 left-3.5 flex items-center gap-1 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10 text-[11px] font-bold uppercase tracking-wider text-white">
              <MapPin className="w-3 h-3 text-[#b3122e]" />
              <span>{car.locationLabel ?? car.location}</span>
            </div>
          )}
        </div>

        {/* Card Content */}
        <div className="p-5 flex flex-col flex-1 justify-between gap-4 w-full bg-[#161616]">
          <div>
            {showLocationEyebrow && (
              <span className="block text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-500 mb-1">
                {locationText}
              </span>
            )}
            <h3 className="font-heading text-xl font-normal text-white tracking-wide line-clamp-2">
              {car.title}
            </h3>
            <p className="text-xs text-zinc-400 font-sans mt-1 leading-relaxed">
              {car.metaLine}
            </p>
          </div>

          {/* Bottom Row: Price on left, Pill Reserve button on right */}
          <div className="flex items-center justify-between gap-3 pt-3.5 border-t border-white/10 mt-auto w-full">
            <div>{renderPrice(car)}</div>

            <a
              href={bookingHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Reserve ${car.title}`}
              className="fleet-reserve-btn relative z-[2] inline-flex items-center justify-center gap-1.5 rounded-full border border-[#b3122e] bg-transparent px-4 py-2 min-h-[36px] font-heading text-xs uppercase tracking-[0.16em] text-white leading-none flex-shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#161616]"
            >
              <span>RESERVE</span>
              <ArrowUpRight className="fleet-reserve-arrow w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </article>
    </div>
  );
};

export default FleetCard;
