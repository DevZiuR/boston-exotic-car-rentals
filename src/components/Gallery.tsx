import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import FleetCard from "@/components/FleetCard";
import { BOOKING_URL, cars as allFleet } from "@/data/fleet";

type FilterKey = "all" | "tristate" | "atlanta" | "miami";

interface FilterTab {
  key: FilterKey;
  label: string;
}

const FILTER_TABS: FilterTab[] = [
  { key: "all", label: "All" },
  { key: "tristate", label: "Tri-State" },
  { key: "atlanta", label: "Atlanta" },
  { key: "miami", label: "Miami" },
];

const getGridColumns = (): number => {
  if (typeof window === "undefined") return 3;
  if (window.matchMedia("(min-width: 1024px)").matches) return 3;
  if (window.matchMedia("(min-width: 768px)").matches) return 2;
  return 1;
};

const Gallery = () => {
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [displayedFilter, setDisplayedFilter] = useState<FilterKey>("all");
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [tabRevision, setTabRevision] = useState(0);
  const [columns, setColumns] = useState<number>(() => getGridColumns());
  const [lockedMinHeight, setLockedMinHeight] = useState<number | null>(null);

  const gridWrapRef = useRef<HTMLDivElement>(null);
  const swapTimerRef = useRef<number | null>(null);
  const releaseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const lgMq = window.matchMedia("(min-width: 1024px)");
    const mdMq = window.matchMedia("(min-width: 768px)");
    const updateCols = () => setColumns(getGridColumns());

    updateCols();
    lgMq.addEventListener("change", updateCols);
    mdMq.addEventListener("change", updateCols);

    return () => {
      lgMq.removeEventListener("change", updateCols);
      mdMq.removeEventListener("change", updateCols);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
      if (releaseTimerRef.current !== null) window.clearTimeout(releaseTimerRef.current);
    };
  }, []);

  const handleTabChange = (nextKey: FilterKey) => {
    if (nextKey === activeFilter) return;

    setActiveFilter(nextKey);

    if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
    if (releaseTimerRef.current !== null) window.clearTimeout(releaseTimerRef.current);

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      setDisplayedFilter(nextKey);
      setTabRevision((prev) => prev + 1);
      setIsFadingOut(false);
      setLockedMinHeight(null);
      return;
    }

    // Lock current height briefly so outgoing fade never causes a layout jump
    if (gridWrapRef.current) {
      setLockedMinHeight(gridWrapRef.current.offsetHeight);
    }
    setIsFadingOut(true);

    swapTimerRef.current = window.setTimeout(() => {
      setDisplayedFilter(nextKey);
      setTabRevision((prev) => prev + 1);
      setIsFadingOut(false);

      releaseTimerRef.current = window.setTimeout(() => {
        setLockedMinHeight(null);
      }, 320);
    }, 130);
  };

  useEffect(() => {
    const onShowSprinters = () => {
      if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
      if (releaseTimerRef.current !== null) window.clearTimeout(releaseTimerRef.current);
      setActiveFilter("all");
      setDisplayedFilter("all");
      setTabRevision((prev) => prev + 1);
      setIsFadingOut(false);
      setLockedMinHeight(null);
    };
    window.addEventListener("smoove:show-sprinters", onShowSprinters);
    return () => window.removeEventListener("smoove:show-sprinters", onShowSprinters);
  }, []);

  const filteredFleet = useMemo(() => {
    switch (displayedFilter) {
      case "tristate":
        return allFleet.filter((car) => car.location === "Tri-State");
      case "atlanta":
        return allFleet.filter((car) => car.location === "Atlanta");
      case "miami":
        return allFleet.filter((car) => car.location === "Miami");
      case "all":
      default:
        return allFleet;
    }
  }, [displayedFilter]);

  return (
    <section
      id="fleet"
      className="py-20 md:py-28 w-full max-w-full bg-[#07070a] text-white overflow-x-hidden border-b border-white/10"
    >
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        {/* Centered Section Header */}
        <div className="text-center mb-10 sm:mb-12">
          <h2 className="font-heading uppercase text-white text-4xl sm:text-5xl md:text-6xl leading-[1.0] tracking-[-0.02em]">
            CHOOSE YOUR ARRIVAL.
          </h2>
        </div>

        {/* Centered Filter Tabs */}
        <div className="flex items-center justify-center gap-6 sm:gap-10 overflow-x-auto pb-3 mb-10 scrollbar-none border-b border-white/10">
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleTabChange(tab.key)}
                className={`relative flex-shrink-0 min-h-[44px] pb-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors duration-200 flex items-center bg-transparent border-0 shadow-none outline-none focus-visible:text-white ${
                  isActive ? "text-white" : "text-zinc-400 hover:text-white"
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#b3122e]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Vehicle Cards Grid (pure CSS transitions + IntersectionObserver) */}
        <div
          ref={gridWrapRef}
          style={
            lockedMinHeight !== null
              ? { minHeight: `${lockedMinHeight}px` }
              : undefined
          }
          className={`transition-opacity duration-150 ease-out ${
            isFadingOut ? "opacity-0" : "opacity-100"
          }`}
        >
          <div
            key={`${displayedFilter}-${tabRevision}`}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          >
            {filteredFleet.map((car, index) => (
              <FleetCard
                key={`${car.id}-${tabRevision}`}
                car={car}
                index={index}
                columns={columns}
                isTabSwitch={tabRevision > 0}
                showLocationEyebrow
              />
            ))}
          </div>
        </div>

        {/* Below the Grid: Centered Outline Button */}
        <div className="mt-12 flex justify-center">
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-btn min-h-[48px] px-8 py-3.5 bg-transparent text-white uppercase rounded-sm border border-white/70 hover:bg-white/10 transition-all duration-300 inline-flex items-center justify-center gap-2"
          >
            <span>VIEW ALL PACKAGES</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default Gallery;
