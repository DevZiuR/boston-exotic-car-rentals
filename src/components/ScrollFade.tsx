import React, { useEffect, useRef, useState } from "react";

interface ScrollFadeProps {
  children: React.ReactNode;
  as?: "div" | "li";
  delayMs?: number;
  durationMs?: number;
  distancePx?: number;
  scaleFrom?: number;
  className?: string;
  style?: React.CSSProperties;
}

const ScrollFade = ({
  children,
  as = "div",
  delayMs = 0,
  durationMs = 650,
  distancePx = 24,
  scaleFrom = 1,
  className = "",
  style,
}: ScrollFadeProps) => {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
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
        threshold: 0.06,
        rootMargin: "0px 0px -24px 0px",
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const mergedStyle = {
    ...style,
    "--reveal-y": `${distancePx}px`,
    "--reveal-scale": `${scaleFrom}`,
    transitionDuration: `${durationMs}ms`,
    transitionDelay: isVisible ? `${delayMs}ms` : "0ms",
  } as React.CSSProperties;

  const combinedClassName = `section-fade-reveal ${
    isVisible ? "is-visible" : ""
  } ${className}`.trim();

  if (as === "li") {
    return (
      <li ref={ref} style={mergedStyle} className={combinedClassName}>
        {children}
      </li>
    );
  }

  return (
    <div ref={ref} style={mergedStyle} className={combinedClassName}>
      {children}
    </div>
  );
};

export default ScrollFade;
