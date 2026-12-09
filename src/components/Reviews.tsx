import { ChevronLeft, ChevronRight, Instagram } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useCallback } from "react";
import RevealOnScroll from "./RevealOnScroll";

// Review screenshots from /public/images/reviews/
const REVIEW_IMAGES = [
  "/images/reviews/snapgram.io_1j8alqkrf4bu.jpg",
  "/images/reviews/snapgram.io_2zbndyy28i8b.jpg",
  "/images/reviews/snapgram.io_5qewmr9jk2n1.jpg",
  "/images/reviews/snapgram.io_6l31hl9r4kn8.jpg",
  "/images/reviews/snapgram.io_87xhfi7vv5ux.jpg",
  "/images/reviews/snapgram.io_b3ybhhgi2fub.jpg",
  "/images/reviews/snapgram.io_hnkad0rgqn4a.jpg",
  "/images/reviews/snapgram.io_hpk1nj8zwtdp.jpg",
  "/images/reviews/snapgram.io_o1wj1vnmep3w.jpg",
  "/images/reviews/snapgram.io_qen9afu3ubjf.jpg",
  "/images/reviews/snapgram.io_qw74fmgbvgtp.jpg",
  "/images/reviews/snapgram.io_yabs99kr8ueg.jpg",
];

const Reviews = () => {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: "start" },
    [Autoplay({ delay: 3500, stopOnInteraction: false })]
  );

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  return (
    <section
      id="reviews"
      className="py-20 md:py-28 bg-black text-white overflow-hidden border-b border-white/10"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading & Carousel Arrows */}
        <RevealOnScroll delay={0} yOffset={20}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12 md:mb-16">
            <h2 className="text-white leading-[1.0] tracking-[-0.02em]">
              <span className="font-heading uppercase text-4xl sm:text-5xl md:text-6xl">
                STRAIGHT FROM THE{" "}
              </span>
              <span className="about-statement italic text-[42px] sm:text-[54px] md:text-[66px]">
                DMs.
              </span>
            </h2>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={scrollPrev}
                aria-label="Previous review"
                className="w-11 h-11 rounded-full border border-white/20 hover:border-white hover:bg-white hover:text-black flex items-center justify-center text-white transition-all duration-300"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={scrollNext}
                aria-label="Next review"
                className="w-11 h-11 rounded-full border border-white/20 hover:border-white hover:bg-white hover:text-black flex items-center justify-center text-white transition-all duration-300"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </RevealOnScroll>

        {/* Carousel */}
        <RevealOnScroll delay={0.08} yOffset={24}>
          <div
            className="overflow-hidden cursor-grab active:cursor-grabbing"
            ref={emblaRef}
          >
            <div className="flex -ml-4 md:-ml-6 items-start">
              {REVIEW_IMAGES.map((imgSrc, idx) => (
                <div
                  key={imgSrc}
                  className="flex-[0_0_80%] sm:flex-[0_0_48%] md:flex-[0_0_32%] lg:flex-[0_0_24%] pl-4 md:pl-6"
                >
                  <div className="rounded-[12px] overflow-hidden bg-neutral-950 border border-white/[0.12] hover:border-white/30 transition-colors duration-300">
                    <img
                      src={imgSrc}
                      alt={`Client review ${idx + 1}`}
                      loading="lazy"
                      className="w-full h-auto block"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        {/* Instagram Button */}
        <RevealOnScroll delay={0.12} yOffset={20} className="mt-12 md:mt-16 text-center">
          <a
            href="https://instagram.com/smooveluxurytransportation"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-transparent border border-white/30 hover:border-white hover:bg-white/5 text-white text-[11px] font-bold uppercase tracking-[0.18em] rounded-sm transition-colors duration-200"
          >
            <Instagram className="w-3.5 h-3.5 text-[#b3122e]" />
            Follow us on Instagram
          </a>
        </RevealOnScroll>
      </div>
    </section>
  );
};

export default Reviews;
