import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PreFooterCTA from "@/components/PreFooterCTA";
import FleetCard from "@/components/FleetCard";
import { ArrowUpRight } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { BOOKING_URL, cars, FleetLocation } from "@/data/fleet";
import { useEffect, useRef, useState, useMemo } from "react";

type CityFilter = "All" | FleetLocation;

const CITY_TABS: { key: CityFilter; label: string }[] = [
    { key: "All", label: "All" },
    { key: "Tri-State", label: "Tri-State" },
    { key: "Atlanta", label: "Atlanta" },
    { key: "Miami", label: "Miami" },
];

const CITY_SECTIONS: { key: FleetLocation; heading: string; subheading?: string }[] = [
    { key: "Tri-State", heading: "TRI-STATE", subheading: "NYC, NJ, PA, CT" },
    { key: "Atlanta", heading: "ATLANTA" },
    { key: "Miami", heading: "MIAMI" },
];

const normalizeCityParam = (raw: string | null): CityFilter => {
    if (!raw) return "All";
    const lower = raw.toLowerCase();
    if (lower === "new york" || lower === "tri-state" || lower === "tristate") return "Tri-State";
    if (lower === "atlanta") return "Atlanta";
    if (lower === "miami") return "Miami";
    return "All";
};

const getGridColumns = (): number => {
    if (typeof window === "undefined") return 3;
    if (window.matchMedia("(min-width: 1024px)").matches) return 3;
    if (window.matchMedia("(min-width: 768px)").matches) return 2;
    return 1;
};

const Fleet = () => {
    const [searchParams] = useSearchParams();
    const initialCity = normalizeCityParam(searchParams.get("city"));
    const [activeCity, setActiveCity] = useState<CityFilter>(initialCity);
    const [displayedCity, setDisplayedCity] = useState<CityFilter>(initialCity);
    const [isFadingOut, setIsFadingOut] = useState(false);
    const [tabRevision, setTabRevision] = useState(0);
    const [columns, setColumns] = useState<number>(() => getGridColumns());
    const [lockedMinHeight, setLockedMinHeight] = useState<number | null>(null);

    const cityRefs = useRef<Record<string, HTMLDivElement | null>>({});
    const sectionsWrapRef = useRef<HTMLDivElement>(null);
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

    useEffect(() => {
        const nextCity = normalizeCityParam(searchParams.get("city"));
        setActiveCity(nextCity);
        setDisplayedCity(nextCity);
        if (nextCity !== "All" && cityRefs.current[nextCity]) {
            setTimeout(() => {
                const element = cityRefs.current[nextCity];
                if (element) {
                    const header = document.querySelector("header");
                    const headerHeight = header ? header.getBoundingClientRect().height : 80;
                    if (window.lenis) {
                        window.lenis.scrollTo(element, { offset: -headerHeight, duration: 1.4 });
                    } else {
                        element.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                }
            }, 300);
        }
    }, [searchParams]);

    const handleCityTabChange = (nextCity: CityFilter) => {
        if (nextCity === activeCity) return;

        setActiveCity(nextCity);

        if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
        if (releaseTimerRef.current !== null) window.clearTimeout(releaseTimerRef.current);

        const reducedMotion =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (reducedMotion) {
            setDisplayedCity(nextCity);
            setTabRevision((prev) => prev + 1);
            setIsFadingOut(false);
            setLockedMinHeight(null);
            return;
        }

        if (sectionsWrapRef.current) {
            setLockedMinHeight(sectionsWrapRef.current.offsetHeight);
        }
        setIsFadingOut(true);

        swapTimerRef.current = window.setTimeout(() => {
            setDisplayedCity(nextCity);
            setTabRevision((prev) => prev + 1);
            setIsFadingOut(false);

            releaseTimerRef.current = window.setTimeout(() => {
                setLockedMinHeight(null);
            }, 320);
        }, 130);
    };

    const visibleSections = useMemo(() => {
        if (displayedCity === "All") return CITY_SECTIONS;
        return CITY_SECTIONS.filter((section) => section.key === displayedCity);
    }, [displayedCity]);

    return (
        <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#07070a] text-white">
            <Header />
            <main className="pt-32 lg:pt-40 pb-20 px-4 md:px-8 max-w-[1400px] mx-auto">
                {/* Page Heading */}
                <div className="text-center mb-10 sm:mb-12">
                    <h1 className="font-heading uppercase text-white text-4xl sm:text-5xl md:text-6xl leading-[1.0] tracking-[-0.02em]">
                        CHOOSE YOUR ARRIVAL.
                    </h1>
                </div>

                {/* City Tabs */}
                <div className="flex items-center justify-center gap-6 sm:gap-10 overflow-x-auto pb-3 mb-12 scrollbar-none border-b border-white/10">
                    {CITY_TABS.map((tab) => {
                        const isActive = activeCity === tab.key;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => handleCityTabChange(tab.key)}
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

                {/* City Sections */}
                <div
                    ref={sectionsWrapRef}
                    style={
                        lockedMinHeight !== null
                            ? { minHeight: `${lockedMinHeight}px` }
                            : undefined
                    }
                    className={`transition-opacity duration-150 ease-out ${
                        isFadingOut ? "opacity-0" : "opacity-100"
                    }`}
                >
                    {visibleSections.map((section, sectionIndex) => {
                        const sectionCars = cars.filter((car) => car.location === section.key);
                        return (
                            <div
                                key={`${section.key}-${tabRevision}`}
                                className={sectionIndex > 0 ? "mt-16" : ""}
                                ref={(el) => {
                                    cityRefs.current[section.key] = el;
                                }}
                            >
                                <div className="flex flex-wrap items-baseline gap-3 mb-6 border-b border-white/10 pb-3">
                                    <h2 className="font-heading uppercase text-3xl sm:text-4xl font-normal text-white">
                                        {section.heading}
                                    </h2>
                                    {section.subheading && (
                                        <span className="text-xs font-mono uppercase tracking-[0.18em] text-zinc-400">
                                            {section.subheading}
                                        </span>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                                    {sectionCars.map((car, index) => (
                                        <FleetCard
                                            key={`${car.id}-${tabRevision}`}
                                            car={car}
                                            index={index}
                                            columns={columns}
                                            isTabSwitch={tabRevision > 0}
                                            showPhotoBadge
                                            showLocationEyebrow={false}
                                        />
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* View All Packages Button */}
                <div className="mt-14 flex justify-center">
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
            </main>
            <PreFooterCTA />
            <Footer />
        </div>
    );
};

export default Fleet;
