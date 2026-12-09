import { useEffect, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { BOOKING_URL } from "@/components/Header";
import { RevealOnScroll, StaggerContainer, StaggerItem } from "./RevealOnScroll";

interface PhotoshootItem {
  src: string;
  alt: string;
  objectPosition: string;
}

const PHOTOSHOOT_IMAGES: PhotoshootItem[] = [
  {
    src: "/images/photoshoots/2.jpg",
    alt: "Smoove Escalade photoshoot",
    objectPosition: "50% 65%",
  },
  {
    src: "/images/photoshoots/3.jpg",
    alt: "Smoove night arrival photoshoot",
    objectPosition: "50% 40%",
  },
  {
    src: "/images/photoshoots/4.jpg",
    alt: "Smoove Escalade interior photoshoot",
    objectPosition: "50% 30%",
  },
  {
    src: "/images/photoshoots/5.jpg",
    alt: "Smoove luxury SUV doorway photoshoot",
    objectPosition: "50% 75%",
  },
  {
    src: "/images/photoshoots/6.jpg",
    alt: "Smoove Maybach photoshoot",
    objectPosition: "50% 55%",
  },
  {
    src: "/images/photoshoots/1.jpg",
    alt: "Smoove black Maybach editorial shoot",
    objectPosition: "50% 68%",
  },
];

const Photoshoots = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + PHOTOSHOOT_IMAGES.length) % PHOTOSHOOT_IMAGES.length
    );
  }, []);

  const showNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % PHOTOSHOOT_IMAGES.length
    );
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, closeLightbox, showPrev, showNext]);

  return (
    <section
      id="photoshoots"
      className="pt-[64px] pb-0 bg-black text-white overflow-hidden border-b border-white/10"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Heading */}
        <RevealOnScroll delay={0} yOffset={20}>
          <div className="text-center mb-[48px]">
            <h2 className="text-white leading-[1.0] tracking-[-0.02em]">
              <span className="font-heading uppercase text-4xl sm:text-5xl md:text-6xl">
                SHOOT THE{" "}
              </span>
              <span className="about-statement italic lowercase text-[42px] sm:text-[54px] md:text-[66px]">
                night.
              </span>
            </h2>
          </div>
        </RevealOnScroll>

        {/* Photos Grid */}
        <StaggerContainer staggerDelay={0.08} className="grid grid-cols-2 md:grid-cols-3 gap-[8px] md:gap-[16px]">
          {PHOTOSHOOT_IMAGES.map((photo, idx) => (
            <StaggerItem key={photo.src} yOffset={20}>
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View photoshoot ${idx + 1} of ${PHOTOSHOOT_IMAGES.length}`}
                className="group relative block w-full aspect-[3/4] overflow-hidden rounded-[8px] bg-neutral-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b3122e] cursor-pointer"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  style={{ objectPosition: photo.objectPosition }}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Bottom CTA */}
        <RevealOnScroll delay={0.1} yOffset={20} className="py-[64px] flex justify-center">
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-btn inline-flex items-center justify-center min-h-[48px] px-8 py-3.5 bg-[#b3122e] hover:bg-[#8e0e24] text-white uppercase rounded-sm shadow-xl transition-colors duration-300"
          >
            BOOK A SHOOT
          </a>
        </RevealOnScroll>
      </div>

      {/* Lightbox */}
      {activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photoshoot lightbox"
          onClick={closeLightbox}
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              showPrev();
            }}
            aria-label="Previous photo"
            className="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl max-h-[85vh] flex items-center justify-center"
          >
            <img
              src={PHOTOSHOOT_IMAGES[activeIndex].src}
              alt={PHOTOSHOOT_IMAGES[activeIndex].alt}
              className="max-w-full max-h-[85vh] object-contain rounded-[8px]"
            />
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              showNext();
            }}
            aria-label="Next photo"
            className="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </section>
  );
};

export default Photoshoots;
