import { useEffect, useRef, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { BOOKING_URL } from "@/components/Header";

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

const getGalleryColumns = (): number => {
  if (typeof window === "undefined") return 3;
  return window.matchMedia("(min-width: 768px)").matches ? 3 : 2;
};

interface PhotoshootTileProps {
  photo: PhotoshootItem;
  index: number;
  total: number;
  columns: number;
  onOpen: (index: number) => void;
}

const PhotoshootTile = ({
  photo,
  index,
  total,
  columns,
  onOpen,
}: PhotoshootTileProps) => {
  const tileRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  // ~100ms stagger across each row on desktop (3 cols), lighter ~55ms stagger on mobile (2 cols)
  const colIndex = index % columns;
  const staggerMs = columns >= 3 ? colIndex * 100 : colIndex * 55;

  useEffect(() => {
    const node = tileRef.current;
    if (!node) return;

    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={tileRef}
      className={`shoot-reveal-item ${isVisible ? "is-visible" : ""}`}
      style={{
        transitionDelay: isVisible ? `${staggerMs}ms` : "0ms",
      }}
    >
      <button
        type="button"
        onClick={() => onOpen(index)}
        aria-label={`View photoshoot ${index + 1} of ${total}`}
        className="shoot-card relative block w-full aspect-[3/4] overflow-hidden rounded-[8px] bg-neutral-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b3122e] cursor-pointer"
      >
        <div
          className={`shoot-photo-settle w-full h-full ${isVisible ? "is-visible" : ""}`}
          style={{
            transitionDelay: isVisible ? `${staggerMs}ms` : "0ms",
          }}
        >
          <img
            src={photo.src}
            alt={photo.alt}
            width={600}
            height={800}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: photo.objectPosition }}
            className="shoot-photo-img w-full h-full aspect-[3/4] object-cover"
          />
        </div>

        {/* Soft dark curtain sliding off bottom-to-top on reveal */}
        <span
          aria-hidden="true"
          className={`shoot-curtain pointer-events-none absolute top-0 left-0 right-0 z-[2] ${
            isVisible ? "is-visible" : ""
          }`}
          style={{
            transitionDelay: isVisible ? `${staggerMs}ms` : "0ms",
          }}
        />

        {/* Thin red border fading in on desktop hover */}
        <span
          aria-hidden="true"
          className="shoot-hover-border pointer-events-none absolute inset-0 z-[3] rounded-[8px]"
        />
      </button>
    </div>
  );
};

const Photoshoots = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [columns, setColumns] = useState<number>(() => getGalleryColumns());

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setColumns(mq.matches ? 3 : 2);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + PHOTOSHOOT_IMAGES.length) % PHOTOSHOOT_IMAGES.length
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
        <div className="text-center mb-[48px]">
          <h2 className="font-heading uppercase text-white text-4xl sm:text-5xl md:text-6xl leading-[1.0] tracking-[-0.02em]">
            SHOOT THE NIGHT.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-zinc-400 font-sans max-w-2xl mx-auto">
            All states · From $120/hr (black truck) to $400/hr (Rolls-Royce Cullinan) · Bring your own photographer unless noted.
          </p>
        </div>

        {/* Photos Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-[8px] md:gap-[16px]">
          {PHOTOSHOOT_IMAGES.map((photo, idx) => (
            <PhotoshootTile
              key={photo.src}
              photo={photo}
              index={idx}
              total={PHOTOSHOOT_IMAGES.length}
              columns={columns}
              onOpen={setActiveIndex}
            />
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="py-[64px] flex justify-center">
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-btn inline-flex items-center justify-center min-h-[48px] px-8 py-3.5 bg-[#b3122e] hover:bg-[#8e0e24] text-white uppercase rounded-sm shadow-xl transition-colors duration-300"
          >
            BOOK A SHOOT
          </a>
        </div>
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
