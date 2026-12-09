import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BOOKING_URL } from "./Header";
import RevealOnScroll from "./RevealOnScroll";

interface PhotoPillProps {
  src: string;
  alt: string;
  index: number;
  reducedMotion: boolean;
  brighten?: "grille" | "starlight";
}

const PhotoPill: React.FC<PhotoPillProps> = ({
  src,
  alt,
  index,
  reducedMotion,
  brighten,
}) => {
  const imgFilter =
    brighten === "grille"
      ? "brightness(1.38) contrast(1.08)"
      : brighten === "starlight"
        ? "brightness(1.5) contrast(1.12)"
        : undefined;

  return (
    <motion.span
      aria-hidden="true"
      initial={reducedMotion ? false : { width: 0, opacity: 0 }}
      whileInView={{ width: "1.6em", opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.65,
        delay: index * 0.12,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{
        height: "0.75em",
        lineHeight: 0,
        verticalAlign: "-0.08em",
        border: "1px solid rgba(255, 255, 255, 0.18)",
      }}
      className="inline-flex items-center justify-center overflow-hidden rounded-full mx-[0.08em] select-none bg-zinc-900"
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        style={{
          width: "1.6em",
          height: "0.75em",
          filter: imgFilter,
        }}
        className="max-w-none object-cover block pointer-events-none select-none"
      />
    </motion.span>
  );
};

const About = () => {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="about"
      className="relative bg-black text-white min-h-[calc(100svh-88px)] flex flex-col justify-center items-center py-[48px] px-4 sm:px-6 lg:px-8 overflow-x-clip border-b border-white/10"
    >
      <div className="w-full max-w-[94vw] mx-auto flex flex-col items-center text-center">
        {/* Editorial Headline with Inline Photo Windows */}
        <RevealOnScroll delay={0} yOffset={20} className="w-full">
          <h2
            className="about-statement w-full mx-auto text-center font-normal text-white select-text text-[clamp(3.5rem,14vw,4.5rem)] md:text-[clamp(2.5rem,min(11vw,15.5vh),11rem)]"
            style={{
              lineHeight: 0.95,
            }}
          >
            We built{" "}
            <PhotoPill
              src="/about/grille.webp"
              alt="Luxury vehicle front grille"
              index={0}
              reducedMotion={reducedMotion}
              brighten="grille"
            />{" "}
            Smoove
            <br className="hidden md:block" />{" "}
            around{" "}
            <PhotoPill
              src="/about/starlight.webp"
              alt="Starlight galaxy headliner"
              index={1}
              reducedMotion={reducedMotion}
              brighten="starlight"
            />
            <br className="hidden md:block" />{" "}
            <em className="italic">the arrival.</em>{" "}
            <PhotoPill
              src="/about/door.webp"
              alt="Chauffeur opening luxury coach door"
              index={2}
              reducedMotion={reducedMotion}
            />
          </h2>
        </RevealOnScroll>

        {/* Supporting Line */}
        <RevealOnScroll delay={0.08} yOffset={24}>
          <p
            className="mt-[48px] font-sans text-sm sm:text-base text-white/75 leading-relaxed tracking-wide max-w-[640px] mx-auto text-center"
            style={{ textWrap: "balance" }}
          >
            Professional chauffeurs in Escalades, Maybachs, Rolls-Royces and
            Sprinters, for airport transfers, nights out, events and photoshoots.
          </p>
        </RevealOnScroll>

        {/* CTA Button */}
        <RevealOnScroll delay={0.16} yOffset={20}>
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-[32px] cta-btn inline-flex items-center justify-center min-h-[48px] px-8 py-3.5 bg-[#b3122e] hover:bg-[#8e0e24] text-white uppercase rounded-sm shadow-xl transition-colors duration-300"
          >
            BOOK NOW
          </a>
        </RevealOnScroll>
      </div>
    </section>
  );
};

export default About;
