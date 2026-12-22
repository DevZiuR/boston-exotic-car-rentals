import { useEffect, useLayoutEffect, useState } from "react";

const HERO_IMAGE_SRC = "/images/hero-bg.png";

type Phase = "in" | "out" | "curtain" | "done";

const shouldSkipPreloader = (): boolean => {
  if (typeof window === "undefined") return true;
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  } catch {
    return false;
  }
  return false;
};

const Preloader = () => {
  const [skip] = useState<boolean>(() => shouldSkipPreloader());
  const [logoVisible, setLogoVisible] = useState(false);
  const [phase, setPhase] = useState<Phase>(skip ? "done" : "in");

  useLayoutEffect(() => {
    document.documentElement.classList.remove("preloader-pending");
  }, []);

  useEffect(() => {
    if (skip) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const startTime = performance.now();
    let cancelled = false;
    let outTimer: number | undefined;
    let curtainTimer: number | undefined;
    let doneTimer: number | undefined;

    const rafId = window.requestAnimationFrame(() => {
      if (!cancelled) setLogoVisible(true);
    });

    const heroReadyPromise = new Promise<void>((resolve) => {
      const img = new Image();
      img.src = HERO_IMAGE_SRC;
      if (img.complete) {
        resolve();
        return;
      }
      img.onload = () => resolve();
      img.onerror = () => resolve();
    });

    const minHoldPromise = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 650);
    });
    const maxWaitPromise = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 1450);
    });

    Promise.race([
      Promise.all([minHoldPromise, heroReadyPromise]),
      maxWaitPromise,
    ]).then(() => {
      if (cancelled) return;
      const elapsed = performance.now() - startTime;
      const remainingMin = Math.max(0, 650 - elapsed);

      outTimer = window.setTimeout(() => {
        if (cancelled) return;
        setPhase("out");

        curtainTimer = window.setTimeout(() => {
          if (cancelled) return;
          setPhase("curtain");
          window.dispatchEvent(new CustomEvent("smoove:curtain-lift"));

          doneTimer = window.setTimeout(() => {
            if (cancelled) return;
            document.documentElement.style.overflow = prevHtmlOverflow;
            document.body.style.overflow = prevBodyOverflow;
            setPhase("done");
          }, 1300);
        }, 350);
      }, remainingMin);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      if (outTimer) window.clearTimeout(outTimer);
      if (curtainTimer) window.clearTimeout(curtainTimer);
      if (doneTimer) window.clearTimeout(doneTimer);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [skip]);

  if (skip || phase === "done") return null;

  const isCurtainLifting = phase === "curtain";
  const isLogoFadingOut = phase === "out" || isCurtainLifting;

  return (
    <div
      aria-hidden="true"
      className="preloader-safety fixed inset-0 z-[9999] bg-black flex items-center justify-center pointer-events-auto"
      style={{
        transform: isCurtainLifting
          ? "translate3d(0, -100%, 0)"
          : "translate3d(0, 0, 0)",
        transition: "transform 1300ms cubic-bezier(0.76, 0, 0.24, 1)",
        willChange: "transform",
      }}
    >
      <img
        src="/images/logo-transparent.png"
        alt=""
        className="w-[160px] md:w-[220px] h-auto object-contain select-none pointer-events-none"
        style={{
          filter: "drop-shadow(0 0 28px rgba(255, 255, 255, 0.14))",
          opacity: isLogoFadingOut ? 0 : logoVisible ? 1 : 0,
          transform: logoVisible ? "scale(1)" : "scale(0.95)",
          transition: isLogoFadingOut
            ? "opacity 350ms ease, transform 550ms ease-out"
            : "opacity 500ms ease-out, transform 500ms ease-out",
          willChange: "opacity, transform",
        }}
      />
    </div>
  );
};

export default Preloader;
