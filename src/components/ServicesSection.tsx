import { ArrowUpRight, Plane } from "lucide-react";
import { RevealOnScroll, StaggerContainer, StaggerItem } from "@/components/RevealOnScroll";

interface ServiceCardItem {
  id: string;
  title: string;
  description: string;
  rate: string;
  image: string | null;
  placeholderLabel?: string;
  actionLabel: string;
  targetSectionId: string;
  prefillService?: string;
}

const SERVICES_LIST: ServiceCardItem[] = [
  {
    id: "premium-chauffeur",
    title: "Premium Chauffeur Service",
    description:
      "Escalades, Maybachs, Rolls-Royces and Sprinters with a professional chauffeur.",
    rate: "Rate on request",
    image: "/images/fleet/galaxy-starlight.jpg",
    actionLabel: "RESERVE",
    targetSectionId: "contact",
    prefillService: "Chauffeur Service",
  },
  {
    id: "private-jet-transfers",
    title: "Private Jet Transfers",
    description:
      "Private jet transfers arranged with a dedicated chauffeur.",
    rate: "Rate on request",
    image: null,
    placeholderLabel: "Photo Placeholder — Private Jet",
    actionLabel: "RESERVE",
    targetSectionId: "contact",
    prefillService: "Private jet",
  },
  {
    id: "nationwide-coverage",
    title: "Nationwide & International Coverage",
    description:
      "Nationwide coverage in all 50 states, and international on request.",
    rate: "Rate on request",
    image: "/about/grille.webp",
    actionLabel: "VIEW STATES",
    targetSectionId: "coverage",
  },
  {
    id: "airport-transfers",
    title: "Airport Transfers",
    description:
      "Chauffeured airport transfers for arrivals and departures.",
    rate: "Rate on request",
    image: "/images/services/corporate.jpg",
    actionLabel: "RESERVE",
    targetSectionId: "contact",
    prefillService: "Airport Transfer",
  },
  {
    id: "events-and-nightlife",
    title: "Events and Nightlife",
    description:
      "Chauffeured luxury transportation for events and nightlife.",
    rate: "Rate on request",
    image: "/images/services/vip service.jpg",
    actionLabel: "RESERVE",
    targetSectionId: "contact",
    prefillService: "Special Event / Birthday",
  },
  {
    id: "prom-and-special-occasions",
    title: "Prom and Special Occasions",
    description:
      "Chauffeured arrivals for prom and special occasions.",
    rate: "Rate on request",
    image: "/images/services/events.jpg",
    actionLabel: "RESERVE",
    targetSectionId: "contact",
    prefillService: "Special Event / Birthday",
  },
  {
    id: "photoshoots",
    title: "Photoshoots",
    description:
      "Luxury vehicles available for photoshoots.",
    rate: "Rate on request",
    image: "/images/photoshoots/5.jpg",
    actionLabel: "VIEW GALLERY",
    targetSectionId: "photoshoots",
  },
];

const ServicesSection = () => {
  const handleServiceAction = (item: ServiceCardItem) => {
    if (item.prefillService) {
      window.dispatchEvent(
        new CustomEvent("smoove:prefill-contact", {
          detail: { service: item.prefillService },
        })
      );
    }

    const el = document.getElementById(item.targetSectionId);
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

  return (
    <section
      id="services"
      className="py-20 md:py-28 bg-black text-white overflow-hidden border-b border-white/10"
    >
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        {/* Centered Section Header */}
        <RevealOnScroll delay={0} yOffset={20}>
          <div className="text-center mb-12 sm:mb-14">
            <span className="text-xs font-bold tracking-[0.2em] text-[#b3122e] font-mono uppercase block mb-4">
              What We Offer
            </span>
            <h2 className="text-white leading-[1.0] tracking-[-0.02em]">
              <span className="font-heading uppercase text-4xl sm:text-5xl md:text-6xl">
                OUR{" "}
              </span>
              <span className="about-statement italic lowercase text-[42px] sm:text-[54px] md:text-[66px]">
                services.
              </span>
            </h2>
          </div>
        </RevealOnScroll>

        {/* Service Cards Grid — Exact Fleet Card Style */}
        <StaggerContainer
          staggerDelay={0.08}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
        >
          {SERVICES_LIST.map((service) => (
            <StaggerItem key={service.id} yOffset={20} className="h-full">
              <button
                type="button"
                onClick={() => handleServiceAction(service)}
                className="group relative flex flex-col text-left w-full bg-[#161616] border border-neutral-800 hover:border-white/25 rounded-2xl overflow-hidden transition-colors duration-300 h-full cursor-pointer"
              >
                {/* 4:3 Photo Ratio Container */}
                <div className="relative w-full aspect-[4/3] overflow-hidden bg-neutral-900">
                  {service.image ? (
                    <img
                      src={service.image}
                      alt={service.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-neutral-900 text-neutral-500 px-4 text-center">
                      <Plane className="w-10 h-10 mb-2 stroke-[1.5] text-neutral-500" />
                      <span className="text-[11px] uppercase tracking-widest font-mono text-neutral-500">
                        {service.placeholderLabel || "Photo Placeholder"}
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Content */}
                <div className="p-5 flex flex-col flex-1 justify-between gap-4 w-full bg-[#161616]">
                  <div>
                    <h3 className="font-heading text-xl font-normal text-white tracking-wide">
                      {service.title}
                    </h3>
                    <p className="text-xs text-zinc-400 font-sans mt-1 leading-relaxed normal-case tracking-normal font-normal">
                      {service.description}
                    </p>
                  </div>

                  {/* Bottom Row: Rate on left, Action link + arrow on right */}
                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10 mt-auto w-full">
                    <div>
                      <span className="text-sm font-normal text-zinc-400 font-sans normal-case tracking-normal">
                        {service.rate}
                      </span>
                    </div>

                    <span className="font-heading text-xs uppercase tracking-[0.18em] text-white group-hover:text-[#b3122e] transition-colors duration-200 inline-flex items-center gap-1.5 flex-shrink-0">
                      <span>{service.actionLabel}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </button>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
};

export default ServicesSection;
