import React from "react";
import RevealOnScroll from "./RevealOnScroll";

interface MarqueeItem {
  text: string;
  serif?: boolean;
}

const MARQUEE_ITEMS: MarqueeItem[] = [
  { text: "SMOOVE LUXURY TRANSPORTATION" },
  { text: "Premium chauffeurs", serif: true },
  { text: "TRI-STATE" },
  { text: "Atlanta", serif: true },
  { text: "MIAMI" },
];

const MarqueeSequence = ({ hidden = false }: { hidden?: boolean }) => (
  <div
    className="flex items-baseline gap-[48px] pr-[48px] shrink-0"
    aria-hidden={hidden ? "true" : undefined}
  >
    {MARQUEE_ITEMS.map((item) => (
      <React.Fragment key={item.text}>
        <span
          className={
            item.serif
              ? "about-statement italic text-white leading-none whitespace-nowrap text-[calc(clamp(28px,3vw,48px)*1.15)]"
              : "font-heading uppercase text-white leading-none whitespace-nowrap text-[clamp(28px,3vw,48px)]"
          }
        >
          {item.text}
        </span>
        <span
          className="text-[#b3122e] text-sm sm:text-base leading-none self-center select-none"
          aria-hidden="true"
        >
          ★
        </span>
      </React.Fragment>
    ))}
  </div>
);

const EmergencyCall = () => {
  return (
    <RevealOnScroll delay={0} yOffset={20}>
      <section
        aria-label="Smoove Luxury Transportation service areas"
        className="relative bg-[#07070a] border-t border-b border-white/[0.12] py-[28px] overflow-hidden"
      >
        <div className="marquee-track">
          {/* Half 1: primary accessible sequence + visual repeat for wide screens */}
          <MarqueeSequence />
          <MarqueeSequence hidden />
          {/* Half 2: duplicated for seamless -50% CSS transform loop */}
          <MarqueeSequence hidden />
          <MarqueeSequence hidden />
        </div>
      </section>
    </RevealOnScroll>
  );
};

export default EmergencyCall;
