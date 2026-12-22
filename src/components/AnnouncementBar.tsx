import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

export interface AnnouncementMessage {
  id: string;
  /** Phrase segments separated by a 6px brand-red diamond (desktop) */
  parts: string[];
  /** Shorter phrase segments shown on mobile (< 640px) so text always fits on one line */
  mobileParts: string[];
  /** Target section hash (e.g. "#contact", "#coverage", "#fleet") */
  href: string;
  /** Special scroll behavior when linking to filtered items like Sprinter cards */
  action?: "scroll-to-sprinters";
  /**
   * Optional expiry date (inclusive).
   * Use "YYYY-MM-DD" to hide automatically after the end of that day,
   * or a full ISO date-time string. Omit to show indefinitely.
   */
  expiresAt?: string;
}

const ROTATE_INTERVAL_MS = 4000;
const TRANSITION_MS = 280;

/**
 * Edit, reorder, add, or remove announcement bar messages in this array.
 * Any message past its `expiresAt` date is hidden automatically.
 */
const ANNOUNCEMENT_MESSAGES: AnnouncementMessage[] = [
  {
    id: "holiday-nye",
    parts: [
      "Now booking holiday & New Year's Eve rides",
      "Message us to reserve",
    ],
    mobileParts: ["Holiday & NYE rides: message us"],
    href: "#contact",
    expiresAt: "2027-01-02",
  },
  {
    id: "nationwide-coverage",
    parts: ["Serving all 50 states", "Tri-State", "Atlanta", "Miami"],
    mobileParts: ["All 50 states", "Tri-State", "ATL", "Miami"],
    href: "#coverage",
  },
  {
    id: "sprinters-early",
    parts: ["Sprinters book 3-4 weeks ahead. Reserve early"],
    mobileParts: ["Sprinters: book 3-4 weeks ahead"],
    href: "#fleet",
    action: "scroll-to-sprinters",
  },
  {
    id: "prom-occasions",
    parts: ["Prom season & special occasions are open for booking"],
    mobileParts: ["Prom season is open for booking"],
    href: "#contact",
  },
];

function isMessageActive(message: AnnouncementMessage, now: Date): boolean {
  if (!message.expiresAt) return true;

  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(message.expiresAt.trim());
  const expiryTime = dateOnlyMatch
    ? new Date(
        Number(dateOnlyMatch[1]),
        Number(dateOnlyMatch[2]) - 1,
        Number(dateOnlyMatch[3]),
        23,
        59,
        59,
        999
      ).getTime()
    : Date.parse(message.expiresAt);

  if (Number.isNaN(expiryTime)) return true;
  return now.getTime() <= expiryTime;
}

function getHeaderOffset(): number {
  const header = document.querySelector("header");
  return header ? header.getBoundingClientRect().height : 120;
}

function scrollToTargetElement(el: HTMLElement) {
  const offset = getHeaderOffset();
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (window.lenis && !reduced) {
    window.lenis.scrollTo(el, { offset: -(offset + 12), duration: 1.4 });
  } else {
    const top = el.getBoundingClientRect().top + window.pageYOffset - offset - 12;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }
}

const renderParts = (id: string, parts: string[], mobile: boolean) =>
  parts.map((part, idx) => (
    <Fragment key={`${id}-${mobile ? "m" : "d"}-${idx}`}>
      {idx > 0 && (
        <span
          aria-hidden="true"
          className={`inline-block w-[6px] h-[6px] rotate-45 bg-[#b3122e] shrink-0 ${
            mobile ? "mx-1.5" : "mx-2.5"
          }`}
        />
      )}
      <span>{part}</span>
    </Fragment>
  ));

const AnnouncementBar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const activeMessages = useMemo(
    () => ANNOUNCEMENT_MESSAGES.filter((msg) => isMessageActive(msg, new Date())),
    []
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const safeIndex =
    activeMessages.length > 0 ? currentIndex % activeMessages.length : 0;
  const currentMessage = activeMessages[safeIndex];

  useEffect(() => {
    if (activeMessages.length <= 1 || isPaused) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let fadeTimer: number | null = null;
    const interval = window.setInterval(() => {
      if (reducedMotion) {
        setCurrentIndex((prev) => (prev + 1) % activeMessages.length);
        return;
      }

      setIsVisible(false);
      fadeTimer = window.setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % activeMessages.length);
        setIsVisible(true);
      }, TRANSITION_MS);
    }, ROTATE_INTERVAL_MS);

    return () => {
      window.clearInterval(interval);
      if (fadeTimer !== null) window.clearTimeout(fadeTimer);
    };
  }, [activeMessages.length, isPaused]);

  const scrollToSprinters = useCallback(() => {
    const existing = document.querySelector<HTMLElement>(
      '#fleet [data-body-style="sprinter"]'
    );
    if (existing) {
      scrollToTargetElement(existing);
      return;
    }

    // If current fleet filter hides Sprinters (e.g. Miami), ask Gallery to show them first
    window.dispatchEvent(new CustomEvent("smoove:show-sprinters"));
    window.setTimeout(() => {
      const target =
        document.querySelector<HTMLElement>('#fleet [data-body-style="sprinter"]') ??
        document.getElementById("fleet");
      if (target) scrollToTargetElement(target);
    }, 240);
  }, []);

  const performNavigation = useCallback(
    (msg: AnnouncementMessage) => {
      if (msg.action === "scroll-to-sprinters") {
        scrollToSprinters();
        return;
      }

      const id = msg.href.replace(/^#/, "");
      const target = document.getElementById(id);
      if (target) {
        scrollToTargetElement(target);
      }
    },
    [scrollToSprinters]
  );

  const handleClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    msg: AnnouncementMessage
  ) => {
    e.preventDefault();

    if (location.pathname !== "/") {
      navigate("/");
      window.setTimeout(() => {
        performNavigation(msg);
      }, 220);
      return;
    }

    performNavigation(msg);
  };

  if (!currentMessage) return null;

  return (
    <div
      role="region"
      aria-label="Announcements"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      className="relative z-10 w-full max-w-full overflow-hidden bg-[#0b0b0b] border-b border-[#b3122e] text-white"
    >
      <div className="w-full max-w-[1400px] mx-auto px-3 sm:px-6 min-h-[34px] py-2 flex items-center justify-center">
        <a
          href={currentMessage.href}
          onClick={(e) => handleClick(e, currentMessage)}
          style={{
            transition: `opacity ${TRANSITION_MS}ms ease, transform ${TRANSITION_MS}ms ease`,
          }}
          className={`group flex items-center justify-center gap-1.5 sm:gap-2 max-w-full min-w-0 text-white focus:outline-none focus-visible:underline focus-visible:underline-offset-4 ${
            isVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 -translate-y-1"
          }`}
        >
          {/* Mobile shorter copy — scales cleanly to fit one line with zero truncation */}
          <span className="sm:hidden inline-flex items-center justify-center text-center whitespace-nowrap font-sans text-[clamp(8.5px,2.55vw,11px)] font-medium tracking-[0.06em] uppercase text-white leading-none">
            {renderParts(currentMessage.id, currentMessage.mobileParts, true)}
          </span>

          {/* Desktop full copy */}
          <span className="hidden sm:inline-flex items-center justify-center text-center whitespace-nowrap font-sans text-[11px] font-medium tracking-[0.1em] uppercase text-white leading-none">
            {renderParts(currentMessage.id, currentMessage.parts, false)}
          </span>

          <ArrowRight
            aria-hidden="true"
            strokeWidth={1.5}
            className="w-3 h-3 sm:w-[14px] sm:h-[14px] shrink-0 text-[#b3122e] transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </a>
      </div>
    </div>
  );
};

export default AnnouncementBar;
