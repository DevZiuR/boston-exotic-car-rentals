import { useState, useMemo } from "react";
import { ArrowUpRight, Car as CarIcon } from "lucide-react";
import { RevealOnScroll, StaggerContainer, StaggerItem } from "@/components/RevealOnScroll";
import { useNavigate } from "react-router-dom";
import { cars as allFleet, Car } from "@/data/fleet";

const BOOKING_URL = "https://smooveluxurybooking.as.me/schedule/b24e2156";

const cleanTitle = (title: string) => title.replace(/\s*\((ATL|MIA)\)/gi, "").trim();

const formatSeatsMin = (car: Car) => {
  const seatsRaw = (car.seats || "4-6").replace(/\s*(Seats|Seat|Max|Passengers|Pax)\s*/gi, "").trim();
  const minRaw = (car.minHours || "3-4").replace(/\s*(Hours|Hour)\s*/gi, "").trim();
  return `${seatsRaw} seats · ${minRaw} hr min`;
};

// 12 curated flagship vehicles (one card per vehicle, zero duplicates)
const SELECTED_VEHICLE_IDS = [1, 2, 3, 14, 12, 13, 5, 6, 7, 8, 9, 10];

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

const Gallery = () => {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");

  // Keep exactly the 12 selected vehicles with no duplicates
  const homeFleet: Car[] = useMemo(() => {
    const map = new Map<number, Car>();
    allFleet.forEach((car) => {
      if (SELECTED_VEHICLE_IDS.includes(car.id)) {
        map.set(car.id, car);
      }
    });
    return SELECTED_VEHICLE_IDS.map((id) => map.get(id)!).filter(Boolean);
  }, []);

  const matchesFilter = (car: Car, filter: FilterKey): boolean => {
    switch (filter) {
      case "tristate":
        return car.location === "New York" || car.location === "Nationwide";
      case "atlanta":
        return car.location === "Atlanta" || car.location === "Nationwide";
      case "miami":
        return car.location === "Miami" || car.location === "Nationwide";
      case "all":
      default:
        return true;
    }
  };

  const filteredFleet = useMemo(() => {
    return homeFleet.filter((car) => matchesFilter(car, activeFilter)).slice(0, 6);
  }, [homeFleet, activeFilter]);

  const handleCarAction = (car: Car) => {
    if (!car.price || car.bookingUrl === "#contact") {
      const el = document.getElementById("contact");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        navigate("/#contact");
      }
    } else {
      window.open(car.bookingUrl || BOOKING_URL, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <section id="fleet" className="py-20 md:py-28 bg-[#07070a] text-white overflow-hidden border-b border-white/10">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">

        {/* Centered Section Header */}
        <RevealOnScroll delay={0} yOffset={20}>
          <div className="text-center mb-10 sm:mb-12">
            <h2 className="text-white leading-[1.0] tracking-[-0.02em]">
              <span className="font-heading uppercase text-4xl sm:text-5xl md:text-6xl">
                CHOOSE YOUR{" "}
              </span>
              <span className="about-statement italic lowercase text-[42px] sm:text-[54px] md:text-[66px]">
                arrival.
              </span>
            </h2>
          </div>
        </RevealOnScroll>

        {/* Centered Filter Tabs */}
        <RevealOnScroll delay={0.08} yOffset={24} className="overflow-hidden">
          <div className="flex items-center justify-center gap-6 sm:gap-10 overflow-x-auto pb-3 mb-10 scrollbar-none border-b border-white/10">
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveFilter(tab.key)}
                  className={`relative flex-shrink-0 min-h-[44px] pb-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors duration-200 flex items-center bg-transparent border-0 shadow-none outline-none ${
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
        </RevealOnScroll>

        {/* Vehicle Cards Grid (Up to 6 per filter) */}
        <StaggerContainer staggerDelay={0.08} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredFleet.map((car) => (
            <StaggerItem key={car.id} yOffset={20} className="h-full">
              <button
                type="button"
                onClick={() => handleCarAction(car)}
                className="group relative flex flex-col text-left w-full bg-[#161616] border border-neutral-800 hover:border-white/25 rounded-2xl overflow-hidden transition-colors duration-300 h-full cursor-pointer"
              >
                {/* 4:3 Photo Ratio Container */}
                <div className="relative w-full aspect-[4/3] overflow-hidden bg-neutral-900">
                  {car.image ? (
                    <img
                      src={car.image}
                      alt={cleanTitle(car.title)}
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/images/fleet/galaxy-starlight.jpg";
                      }}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-neutral-900 text-neutral-500">
                      <CarIcon className="w-10 h-10 mb-2 stroke-[1.5] text-neutral-500" />
                      <span className="text-[11px] uppercase tracking-widest font-mono text-neutral-500">
                        Photo Coming Soon
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Content */}
                <div className="p-5 flex flex-col flex-1 justify-between gap-4 w-full bg-[#161616]">
                  <div>
                    <h3 className="font-heading text-xl font-normal text-white tracking-wide line-clamp-1">
                      {cleanTitle(car.title)}
                    </h3>
                    <p className="text-xs text-zinc-400 font-sans mt-1">
                      {formatSeatsMin(car)}
                    </p>
                  </div>

                  {/* Bottom Row: Price on left, RESERVE text link + arrow on right */}
                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10 mt-auto w-full">
                    <div>
                      {car.price ? (
                        <div className="text-lg font-bold text-white font-sans">
                          <span>{car.price}</span>
                          <span className="text-xs text-zinc-400 font-normal">/hr</span>
                        </div>
                      ) : (
                        <span className="text-sm font-normal text-zinc-400 font-sans">
                          Rate on request
                        </span>
                      )}
                    </div>

                    <span className="font-heading text-xs uppercase tracking-[0.18em] text-white group-hover:text-[#b3122e] transition-colors duration-200 inline-flex items-center gap-1.5 flex-shrink-0">
                      <span>RESERVE</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </button>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Below the Grid: Centered Outline Button */}
        <RevealOnScroll delay={0.1} yOffset={20} className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={() => navigate("/fleet")}
            className="cta-btn min-h-[48px] px-8 py-3.5 bg-transparent text-white uppercase rounded-sm border border-white/70 hover:bg-white/10 transition-all duration-300 inline-flex items-center justify-center"
          >
            VIEW THE FULL FLEET
          </button>
        </RevealOnScroll>

      </div>
    </section>
  );
};

export default Gallery;
