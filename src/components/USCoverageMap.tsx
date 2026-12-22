import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { geoAlbersUsa, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import { ArrowUpRight, X } from "lucide-react";
import statesAtlas from "us-atlas/states-albers-10m.json";
import {
  FEATURED_HUB_FIPS,
  FEATURED_PINS,
  STATE_INFO_BY_FIPS,
  getHubForStateFips,
  type CoverageRegionId,
} from "@/data/coverageHubs";

interface USCoverageMapProps {
  onSelectState: (fips: string, stateName: string) => void;
  onSelectPin: (regionId: Extract<CoverageRegionId, "tri-state" | "atlanta" | "miami">) => void;
  onHoverStateName?: (stateName: string | null) => void;
}

interface StatePathItem {
  fips: string;
  name: string;
  d: string;
  centroid: [number, number];
}

interface RouteArcSpec {
  id: string;
  from: [number, number];
  to: [number, number];
  curveLift: number;
  kind: "hub" | "nationwide";
}

interface ActiveTarget {
  kind: "state" | "pin";
  id: string; // fips for state, pin.id for pin
  label: string;
  pinId?: Extract<CoverageRegionId, "tri-state" | "atlanta" | "miami">;
  x: number;
  y: number;
  arcD: string;
  flightDurationMs: number;
  arrived: boolean;
  /** True briefly on arrival for the vivid brand-red pulse highlight */
  arrivalFlash: boolean;
}

const ROUTE_ARCS: RouteArcSpec[] = [
  { id: "ny-atl", from: [-74.006, 40.7128], to: [-84.388, 33.749], curveLift: 42, kind: "hub" },
  { id: "atl-mia", from: [-84.388, 33.749], to: [-80.1918, 25.7617], curveLift: 36, kind: "hub" },
  { id: "ny-mia", from: [-74.006, 40.7128], to: [-80.1918, 25.7617], curveLift: -54, kind: "hub" },
  { id: "ny-midwest", from: [-74.006, 40.7128], to: [-87.6298, 41.8781], curveLift: 48, kind: "nationwide" },
  { id: "ny-nw", from: [-74.006, 40.7128], to: [-122.3321, 47.6062], curveLift: 105, kind: "nationwide" },
  { id: "atl-sw", from: [-84.388, 33.749], to: [-96.797, 32.7767], curveLift: 44, kind: "nationwide" },
  { id: "atl-west", from: [-84.388, 33.749], to: [-118.2437, 34.0522], curveLift: 92, kind: "nationwide" },
  { id: "mia-mountain", from: [-80.1918, 25.7617], to: [-104.9903, 39.7392], curveLift: 74, kind: "nationwide" },
];

const MAP_WIDTH = 975;
const MAP_HEIGHT = 610;
const IDLE_FLIGHT_MS = 3200;
const TRAIL_FADE_MS = 1500;
const IDLE_PAUSE_BETWEEN_LEGS_MS = 350;
const RIPPLE_DURATION_MS = 1150;
const ARRIVAL_FLASH_MS = 1500;

/** Luxurious slow start, smooth glide, soft landing (no bounce or spin) */
function easeFlight(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const cubic =
    clamped < 0.5
      ? 4 * clamped * clamped * clamped
      : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
  const quart =
    clamped < 0.5
      ? 8 * clamped * clamped * clamped * clamped
      : 1 - Math.pow(-2 * clamped + 2, 4) / 2;
  return cubic * 0.65 + quart * 0.35;
}

function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

function buildQuadraticArcData(
  start: [number, number],
  end: [number, number],
  lift: number,
  clampControlY = false
): { d: string; reverseD: string } {
  const mx = (start[0] + end[0]) / 2;
  const my = (start[1] + end[1]) / 2;
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const sign = ny > 0 ? -1 : 1;
  const cx = mx + nx * lift * sign;
  let cy = my + ny * lift * sign;
  if (clampControlY) {
    cy = Math.max(22, Math.min(MAP_HEIGHT - 22, cy));
  }
  const d = `M ${start[0].toFixed(1)} ${start[1].toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${end[0].toFixed(1)} ${end[1].toFixed(1)}`;
  const reverseD = `M ${end[0].toFixed(1)} ${end[1].toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${start[0].toFixed(1)} ${start[1].toFixed(1)}`;
  return { d, reverseD };
}

const USCoverageMap = ({
  onSelectState,
  onSelectPin,
  onHoverStateName,
}: USCoverageMapProps) => {
  const [hoveredFips, setHoveredFips] = useState<string | null>(null);
  const [focusedPinId, setFocusedPinId] = useState<string | null>(null);
  const [isInView, setIsInView] = useState<boolean>(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const [activeTarget, setActiveTarget] = useState<ActiveTarget | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const mobileScrollRef = useRef<HTMLDivElement>(null);
  const flightPathRef = useRef<SVGPathElement>(null);
  const trailGlowRef = useRef<SVGPathElement>(null);
  const trailCoreRef = useRef<SVGPathElement>(null);
  const planeGroupRef = useRef<SVGGElement>(null);
  const rippleOuterRef = useRef<SVGCircleElement>(null);
  const rippleInnerRef = useRef<SVGCircleElement>(null);
  const arrivalFlashTimerRef = useRef<number | null>(null);

  // Track active flight trigger counter so clicking a new state cleanly resets rAF
  const [flightRunId, setFlightRunId] = useState(0);

  const statePaths = useMemo<StatePathItem[]>(() => {
    const topology = statesAtlas as unknown as Topology<{
      states: GeometryCollection<{ name: string }>;
    }>;
    const collection = feature(topology, topology.objects.states);
    const pathGenerator = geoPath();

    return collection.features
      .map((feat) => {
        const fips = String(feat.id ?? "").padStart(2, "0");
        const info = STATE_INFO_BY_FIPS[fips];
        if (!info) return null;
        const d = pathGenerator(feat);
        if (!d) return null;
        let centroid = pathGenerator.centroid(feat) as [number, number];
        if (!centroid || Number.isNaN(centroid[0]) || Number.isNaN(centroid[1])) {
          const bounds = pathGenerator.bounds(feat);
          centroid = [
            (bounds[0][0] + bounds[1][0]) / 2,
            (bounds[0][1] + bounds[1][1]) / 2,
          ];
        }
        return { fips, name: info.name, d, centroid };
      })
      .filter((item): item is StatePathItem => item !== null);
  }, []);

  const projection = useMemo(
    () => geoAlbersUsa().scale(1300).translate([487.5, 305]),
    []
  );

  const projectedPins = useMemo(() => {
    return FEATURED_PINS.map((pin) => {
      const point = projection(pin.coordinates);
      return {
        ...pin,
        x: point ? point[0] : 0,
        y: point ? point[1] : 0,
      };
    });
  }, [projection]);

  const projectedArcs = useMemo(() => {
    return ROUTE_ARCS.map((arc) => {
      const start = projection(arc.from);
      const end = projection(arc.to);
      if (!start || !end) return null;
      const { d, reverseD } = buildQuadraticArcData(start, end, arc.curveLift);
      return {
        ...arc,
        start,
        end,
        d,
        reverseD,
      };
    }).filter((a): a is NonNullable<typeof a> => a !== null);
  }, [projection]);

  // Idle loop arcs: Tri-State -> Atlanta -> Miami -> Tri-State along existing hub arcs
  const idleArcPaths = useMemo(() => {
    const nyAtl = projectedArcs.find((a) => a.id === "ny-atl");
    const atlMia = projectedArcs.find((a) => a.id === "atl-mia");
    const nyMia = projectedArcs.find((a) => a.id === "ny-mia");
    const legs: string[] = [];
    if (nyAtl) legs.push(nyAtl.d);
    if (atlMia) legs.push(atlMia.d);
    if (nyMia) legs.push(nyMia.reverseD);
    return legs;
  }, [projectedArcs]);

  // Listen for prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // On mobile, start scrolled to the right so Tri-State, Atlanta & Miami hubs are visible right away
  useEffect(() => {
    const el = mobileScrollRef.current;
    if (!el || typeof window === "undefined") return;
    if (window.innerWidth < 640 && el.scrollWidth > el.clientWidth) {
      el.scrollLeft = el.scrollWidth - el.clientWidth;
    }
  }, []);

  // Pause animations when the map scrolls off-screen
  useEffect(() => {
    if (typeof window === "undefined") return;
    const node = containerRef.current;
    if (!node || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.05 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Cleanup arrival flash timeout
  useEffect(() => {
    return () => {
      if (arrivalFlashTimerRef.current !== null) {
        window.clearTimeout(arrivalFlashTimerRef.current);
      }
    };
  }, []);

  // Dismiss chip with Escape key
  useEffect(() => {
    if (!activeTarget) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveTarget(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeTarget]);

  const hideFlightElements = useCallback(() => {
    if (planeGroupRef.current) {
      planeGroupRef.current.style.opacity = "0";
    }
    if (trailGlowRef.current) {
      trailGlowRef.current.style.opacity = "0";
    }
    if (trailCoreRef.current) {
      trailCoreRef.current.style.opacity = "0";
    }
    if (rippleOuterRef.current) {
      rippleOuterRef.current.style.opacity = "0";
    }
    if (rippleInnerRef.current) {
      rippleInnerRef.current.style.opacity = "0";
    }
  }, []);

  const findNearestHubOrigin = useCallback(
    (destX: number, destY: number, excludePinId?: string) => {
      const candidates = projectedPins
        .filter((pin) => pin.id !== excludePinId)
        .map((pin) => ({
          pin,
          dist: Math.hypot(destX - pin.x, destY - pin.y),
        }))
        .sort((a, b) => a.dist - b.dist);

      // Ensure a graceful visible flight arc if the clicked state's centroid sits right on top of a hub
      const preferred = candidates.find((c) => c.dist >= 44) ?? candidates[0];
      return preferred;
    },
    [projectedPins]
  );

  const launchFlightTo = useCallback(
    (params: {
      kind: "state" | "pin";
      id: string;
      label: string;
      pinId?: Extract<CoverageRegionId, "tri-state" | "atlanta" | "miami">;
      x: number;
      y: number;
    }) => {
      if (arrivalFlashTimerRef.current !== null) {
        window.clearTimeout(arrivalFlashTimerRef.current);
        arrivalFlashTimerRef.current = null;
      }

      const nearest = findNearestHubOrigin(
        params.x,
        params.y,
        params.kind === "pin" ? params.pinId : undefined
      );

      let arcD = "";
      let flightDurationMs = 1450;

      if (nearest) {
        const origin: [number, number] = [nearest.pin.x, nearest.pin.y];
        const dest: [number, number] = [params.x, params.y];
        const dist = nearest.dist;
        const lift = Math.min(108, Math.max(28, dist * 0.22));
        arcD = buildQuadraticArcData(origin, dest, lift, true).d;
        // Luxurious 1.2s–1.8s duration scaled by distance
        const normDist = Math.max(0, Math.min(1, (dist - 70) / 560));
        flightDurationMs = Math.round(1200 + normDist * 600);
      }

      if (prefersReducedMotion) {
        hideFlightElements();
        setActiveTarget({
          ...params,
          arcD,
          flightDurationMs: 0,
          arrived: true,
          arrivalFlash: true,
        });
        return;
      }

      setActiveTarget({
        ...params,
        arcD,
        flightDurationMs,
        arrived: false,
        arrivalFlash: false,
      });
      setFlightRunId((prev) => prev + 1);
    },
    [findNearestHubOrigin, prefersReducedMotion, hideFlightElements]
  );

  const handleStateClick = useCallback(
    (state: StatePathItem) => {
      launchFlightTo({
        kind: "state",
        id: state.fips,
        label: state.name,
        x: state.centroid[0],
        y: state.centroid[1],
      });
    },
    [launchFlightTo]
  );

  const handlePinClick = useCallback(
    (pin: (typeof projectedPins)[number]) => {
      const displayLabel =
        pin.id === "tri-state"
          ? "Tri-State"
          : pin.id === "atlanta"
            ? "Atlanta"
            : "Miami";
      launchFlightTo({
        kind: "pin",
        id: pin.id,
        label: displayLabel,
        pinId: pin.id,
        x: pin.x,
        y: pin.y,
      });
    },
    [launchFlightTo]
  );

  const handleChipRequestClick = useCallback(() => {
    if (!activeTarget) return;
    if (activeTarget.kind === "pin" && activeTarget.pinId) {
      onSelectPin(activeTarget.pinId);
    } else {
      onSelectState(activeTarget.id, activeTarget.label);
    }
  }, [activeTarget, onSelectPin, onSelectState]);

  // Main SVG Animation Loop: handles both interactive click flights and idle hub loop
  useEffect(() => {
    if (prefersReducedMotion || !isInView) {
      hideFlightElements();
      return;
    }

    const pathEl = flightPathRef.current;
    const trailGlowEl = trailGlowRef.current;
    const trailCoreEl = trailCoreRef.current;
    const planeEl = planeGroupRef.current;
    const rippleOuterEl = rippleOuterRef.current;
    const rippleInnerEl = rippleInnerRef.current;
    if (!pathEl || !trailGlowEl || !trailCoreEl || !planeEl) return;

    let rafId: number | null = null;
    let lastTime: number | null = null;

    // Mode A: Interactive click flight (runs once, triggers arrival ripple + chip, fades trail over 1.5s)
    if (activeTarget && activeTarget.arcD) {
      if (activeTarget.arrived) {
        // Already arrived (e.g. scrolled back into view while chip is open): keep clean static state
        hideFlightElements();
        return;
      }

      const flightDuration = activeTarget.flightDurationMs;
      pathEl.setAttribute("d", activeTarget.arcD);
      trailGlowEl.setAttribute("d", activeTarget.arcD);
      trailCoreEl.setAttribute("d", activeTarget.arcD);

      const totalLen = pathEl.getTotalLength();
      if (totalLen <= 0) return;

      trailGlowEl.style.strokeDasharray = `${totalLen}`;
      trailCoreEl.style.strokeDasharray = `${totalLen}`;

      if (rippleOuterEl && rippleInnerEl) {
        rippleOuterEl.setAttribute("cx", `${activeTarget.x}`);
        rippleOuterEl.setAttribute("cy", `${activeTarget.y}`);
        rippleInnerEl.setAttribute("cx", `${activeTarget.x}`);
        rippleInnerEl.setAttribute("cy", `${activeTarget.y}`);
        rippleOuterEl.style.opacity = "0";
        rippleInnerEl.style.opacity = "0";
      }

      let elapsed = 0;
      let arrivalTriggered = false;
      const totalDuration = flightDuration + Math.max(TRAIL_FADE_MS, RIPPLE_DURATION_MS);

      const tickClickFlight = (now: number) => {
        if (lastTime === null) lastTime = now;
        const dt = Math.min(64, now - lastTime);
        lastTime = now;
        elapsed += dt;

        if (elapsed <= flightDuration) {
          const rawT = elapsed / flightDuration;
          const easedT = easeFlight(rawT);
          const dist = totalLen * easedT;

          const pt = pathEl.getPointAtLength(dist);
          const pBefore = pathEl.getPointAtLength(Math.max(0, dist - 2));
          const pAfter = pathEl.getPointAtLength(Math.min(totalLen, dist + 2));
          const angle =
            Math.atan2(pAfter.y - pBefore.y, pAfter.x - pBefore.x) *
            (180 / Math.PI);

          // Soft fade-in on takeoff, soft fade-out at final landing
          const planeAlpha =
            rawT < 0.08
              ? rawT / 0.08
              : rawT > 0.92
                ? Math.max(0, (1 - rawT) / 0.08)
                : 1;

          planeEl.setAttribute(
            "transform",
            `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}) rotate(${angle.toFixed(2)})`
          );
          planeEl.style.opacity = `${planeAlpha.toFixed(3)}`;

          // Red glowing trail follows right behind the plane
          const dashOffset = Math.max(0, totalLen - dist);
          trailGlowEl.style.strokeDashoffset = `${dashOffset.toFixed(2)}`;
          trailCoreEl.style.strokeDashoffset = `${dashOffset.toFixed(2)}`;
          trailGlowEl.style.opacity = "0.85";
          trailCoreEl.style.opacity = "0.95";
        } else {
          // Plane has arrived
          planeEl.style.opacity = "0";

          if (!arrivalTriggered) {
            arrivalTriggered = true;
            setActiveTarget((prev) =>
              prev ? { ...prev, arrived: true, arrivalFlash: true } : null
            );
            arrivalFlashTimerRef.current = window.setTimeout(() => {
              setActiveTarget((prev) =>
                prev ? { ...prev, arrivalFlash: false } : null
              );
            }, ARRIVAL_FLASH_MS);
          }

          const postElapsed = elapsed - flightDuration;

          // Fade out glowing red trail over ~1.5s
          const trailFadeT = Math.min(1, postElapsed / TRAIL_FADE_MS);
          const trailOpacity = 1 - easeOutCubic(trailFadeT);
          trailGlowEl.style.strokeDashoffset = "0";
          trailCoreEl.style.strokeDashoffset = "0";
          trailGlowEl.style.opacity = `${(0.85 * trailOpacity).toFixed(3)}`;
          trailCoreEl.style.opacity = `${(0.95 * trailOpacity).toFixed(3)}`;

          // Soft destination arrival ripple
          if (rippleOuterEl && rippleInnerEl) {
            const rippleT = Math.min(1, postElapsed / RIPPLE_DURATION_MS);
            const easedRipple = easeOutCubic(rippleT);
            rippleOuterEl.setAttribute("r", `${(5 + easedRipple * 26).toFixed(2)}`);
            rippleOuterEl.style.opacity = `${((1 - rippleT) * 0.85).toFixed(3)}`;

            const innerT = Math.max(0, Math.min(1, (postElapsed - 140) / (RIPPLE_DURATION_MS - 140)));
            const easedInner = easeOutCubic(innerT);
            rippleInnerEl.setAttribute("r", `${(3 + easedInner * 18).toFixed(2)}`);
            rippleInnerEl.style.opacity =
              postElapsed > 140 ? `${((1 - innerT) * 0.65).toFixed(3)}` : "0";
          }
        }

        if (elapsed < totalDuration) {
          rafId = window.requestAnimationFrame(tickClickFlight);
        } else {
          hideFlightElements();
        }
      };

      rafId = window.requestAnimationFrame(tickClickFlight);
      return () => {
        if (rafId !== null) window.cancelAnimationFrame(rafId);
      };
    }

    // Mode B: Idle state — continuously loop plane along Tri-State / Atlanta / Miami arcs
    if (idleArcPaths.length === 0) return;

    if (rippleOuterEl) rippleOuterEl.style.opacity = "0";
    if (rippleInnerEl) rippleInnerEl.style.opacity = "0";

    let legIndex = 0;
    let legElapsed = 0;
    let totalLen = 0;

    const loadLeg = (index: number) => {
      const d = idleArcPaths[index % idleArcPaths.length];
      pathEl.setAttribute("d", d);
      trailGlowEl.setAttribute("d", d);
      trailCoreEl.setAttribute("d", d);
      totalLen = pathEl.getTotalLength();
      trailGlowEl.style.strokeDasharray = `${totalLen}`;
      trailCoreEl.style.strokeDasharray = `${totalLen}`;
      trailGlowEl.style.strokeDashoffset = `${totalLen}`;
      trailCoreEl.style.strokeDashoffset = `${totalLen}`;
    };

    loadLeg(legIndex);

    const legCycleDuration = IDLE_FLIGHT_MS + TRAIL_FADE_MS + IDLE_PAUSE_BETWEEN_LEGS_MS;

    const tickIdleLoop = (now: number) => {
      if (lastTime === null) lastTime = now;
      const dt = Math.min(64, now - lastTime);
      lastTime = now;
      legElapsed += dt;

      if (legElapsed >= legCycleDuration) {
        legElapsed = 0;
        legIndex = (legIndex + 1) % idleArcPaths.length;
        loadLeg(legIndex);
      }

      if (legElapsed <= IDLE_FLIGHT_MS && totalLen > 0) {
        const rawT = legElapsed / IDLE_FLIGHT_MS;
        const easedT = easeFlight(rawT);
        const dist = totalLen * easedT;

        const pt = pathEl.getPointAtLength(dist);
        const pBefore = pathEl.getPointAtLength(Math.max(0, dist - 2));
        const pAfter = pathEl.getPointAtLength(Math.min(totalLen, dist + 2));
        const angle =
          Math.atan2(pAfter.y - pBefore.y, pAfter.x - pBefore.x) *
          (180 / Math.PI);

        const planeAlpha =
          rawT < 0.1
            ? rawT / 0.1
            : rawT > 0.88
              ? Math.max(0, (1 - rawT) / 0.12)
              : 0.95;

        planeEl.setAttribute(
          "transform",
          `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}) rotate(${angle.toFixed(2)})`
        );
        planeEl.style.opacity = `${planeAlpha.toFixed(3)}`;

        // Soft glowing red trail lighting up the route behind the plane
        const dashOffset = Math.max(0, totalLen - dist);
        trailGlowEl.style.strokeDashoffset = `${dashOffset.toFixed(2)}`;
        trailCoreEl.style.strokeDashoffset = `${dashOffset.toFixed(2)}`;
        trailGlowEl.style.opacity = "0.68";
        trailCoreEl.style.opacity = "0.82";
      } else if (legElapsed <= IDLE_FLIGHT_MS + TRAIL_FADE_MS) {
        // Plane finished leg; red glowing trail fades out gently over ~1.5s
        planeEl.style.opacity = "0";
        const fadeT = (legElapsed - IDLE_FLIGHT_MS) / TRAIL_FADE_MS;
        const opacity = 1 - easeOutCubic(fadeT);
        trailGlowEl.style.strokeDashoffset = "0";
        trailCoreEl.style.strokeDashoffset = "0";
        trailGlowEl.style.opacity = `${(0.68 * opacity).toFixed(3)}`;
        trailCoreEl.style.opacity = `${(0.82 * opacity).toFixed(3)}`;
      } else {
        planeEl.style.opacity = "0";
        trailGlowEl.style.opacity = "0";
        trailCoreEl.style.opacity = "0";
      }

      rafId = window.requestAnimationFrame(tickIdleLoop);
    };

    rafId = window.requestAnimationFrame(tickIdleLoop);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion, isInView, activeTarget?.arcD, flightRunId, idleArcPaths, hideFlightElements]);

  // Compute smart clamped overlay chip position in % of SVG viewBox
  const chipStyle = useMemo<React.CSSProperties | null>(() => {
    if (!activeTarget || !activeTarget.arrived) return null;
    const rawLeftPct = (activeTarget.x / MAP_WIDTH) * 100;
    const rawTopPct = (activeTarget.y / MAP_HEIGHT) * 100;
    const clampedLeftPct = Math.max(15, Math.min(85, rawLeftPct));
    const placeBelow = activeTarget.y < 118;

    return {
      left: `${clampedLeftPct.toFixed(2)}%`,
      top: `${rawTopPct.toFixed(2)}%`,
      transform: placeBelow
        ? "translate(-50%, 16px)"
        : "translate(-50%, calc(-100% - 14px))",
    };
  }, [activeTarget]);

  const animPlayState: "running" | "paused" =
    isInView && !prefersReducedMotion ? "running" : "paused";

  return (
    <div ref={containerRef} className="relative w-full max-w-full overflow-x-hidden">
      {/* Subtle luminous radial glow behind the US map */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 50% 48%, rgba(255, 255, 255, 0.045) 0%, rgba(255, 255, 255, 0) 70%), radial-gradient(circle at 78% 54%, rgba(220, 38, 68, 0.16) 0%, rgba(179, 18, 46, 0) 55%)",
        }}
      />

      {/* Horizontal touch-scroll viewport on mobile so states and hubs are much larger */}
      <div
        ref={mobileScrollRef}
        className="relative z-10 w-full overflow-x-auto sm:overflow-visible scrollbar-none"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {/* Inner aspect-matched wrapper so the floating label chip aligns precisely with SVG coordinates */}
        <div className="relative w-[600px] sm:w-full max-w-[1060px] mx-auto overflow-hidden">
          <svg
            viewBox="0 0 975 610"
            role="img"
            aria-label="Interactive map of the United States showing nationwide chauffeur service across all 50 states with featured hubs in Tri-State, Atlanta, and Miami"
            className="w-full h-auto max-h-[660px] mx-auto block select-none"
          >
          <defs>
            <filter id="smoove-crimson-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="smoove-trail-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="smoove-plane-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="1" stdDeviation="2" floodColor="#b3122e" floodOpacity="0.85" />
            </filter>
          </defs>

          {/* All 50 States */}
          <g>
            {statePaths.map((state) => {
              const isHovered = hoveredFips === state.fips;
              const isFeatured = FEATURED_HUB_FIPS.has(state.fips);
              const isSelectedState =
                activeTarget?.kind === "state" &&
                activeTarget.id === state.fips &&
                activeTarget.arrived;
              const isSelectedHubState =
                activeTarget?.kind === "pin" &&
                activeTarget.arrived &&
                getHubForStateFips(state.fips) === activeTarget.pinId;
              const isSelected = isSelectedState || isSelectedHubState;
              const isArrivalFlash = isSelected && activeTarget?.arrivalFlash;

              let fill = "#262630";
              let stroke = "rgba(255, 255, 255, 0.2)";
              let strokeWidth = 0.9;

              if (isFeatured) {
                fill = "rgba(204, 24, 56, 0.42)";
                stroke = "rgba(255, 92, 120, 0.78)";
                strokeWidth = 1.2;
              }
              if (isSelected) {
                fill = isArrivalFlash ? "#b3122e" : "rgba(179, 18, 46, 0.68)";
                stroke = isArrivalFlash
                  ? "rgba(255, 255, 255, 0.95)"
                  : "rgba(255, 110, 134, 0.88)";
                strokeWidth = isArrivalFlash ? 1.6 : 1.35;
              }
              if (isHovered) {
                fill = "#c81635";
                stroke = "rgba(255, 255, 255, 0.85)";
                strokeWidth = 1.45;
              }

              return (
                <path
                  key={state.fips}
                  d={state.d}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  strokeLinejoin="round"
                  className="cursor-pointer transition-[fill,stroke] duration-300 focus:outline-none"
                  tabIndex={0}
                  role="button"
                  aria-label={`Request a ride in ${state.name}`}
                  onMouseEnter={() => {
                    setHoveredFips(state.fips);
                    onHoverStateName?.(state.name);
                  }}
                  onMouseLeave={() => {
                    setHoveredFips(null);
                    onHoverStateName?.(null);
                  }}
                  onFocus={() => {
                    setHoveredFips(state.fips);
                    onHoverStateName?.(state.name);
                  }}
                  onBlur={() => {
                    setHoveredFips(null);
                    onHoverStateName?.(null);
                  }}
                  onClick={() => handleStateClick(state)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleStateClick(state);
                    }
                  }}
                >
                  <title>{state.name}</title>
                </path>
              );
            })}
          </g>

          {/* Existing Animated Route Arcs */}
          <g className="pointer-events-none">
            {projectedArcs.map((arc) => {
              const isHubArc = arc.kind === "hub";
              return (
                <g key={arc.id}>
                  <path
                    d={arc.d}
                    fill="none"
                    stroke={isHubArc ? "rgba(255, 77, 109, 0.4)" : "rgba(255, 255, 255, 0.14)"}
                    strokeWidth={isHubArc ? 1.6 : 1.05}
                  />
                  <path
                    d={arc.d}
                    fill="none"
                    stroke={isHubArc ? "#ff6b84" : "rgba(255, 255, 255, 0.45)"}
                    strokeWidth={isHubArc ? 1.85 : 1.15}
                    strokeLinecap="round"
                    filter={isHubArc ? "url(#smoove-crimson-glow)" : undefined}
                    className={isHubArc ? "map-arc-flow" : "map-arc-flow-slow"}
                    style={{ animationPlayState: animPlayState }}
                  />
                  {!isHubArc && (
                    <circle
                      cx={arc.end[0]}
                      cy={arc.end[1]}
                      r={2.4}
                      fill="rgba(255, 255, 255, 0.65)"
                    />
                  )}
                </g>
              );
            })}
          </g>

          {/* Active Flight Layer: Glowing Red Trail + Destination Arrival Ripple + Plane Silhouette */}
          <g className="pointer-events-none" aria-hidden="true">
            {/* Hidden geometry reference path for getTotalLength / getPointAtLength */}
            <path ref={flightPathRef} d="" fill="none" stroke="none" />

            {/* Soft glowing red aura behind the plane */}
            <path
              ref={trailGlowRef}
              d=""
              fill="none"
              stroke="#b3122e"
              strokeWidth={4.5}
              strokeLinecap="round"
              filter="url(#smoove-trail-glow)"
              style={{ opacity: 0 }}
            />

            {/* Crisp luminous crimson core trail */}
            <path
              ref={trailCoreRef}
              d=""
              fill="none"
              stroke="#ff5c7a"
              strokeWidth={2}
              strokeLinecap="round"
              filter="url(#smoove-crimson-glow)"
              style={{ opacity: 0 }}
            />

            {/* Soft Arrival Ripples at Destination */}
            <circle
              ref={rippleOuterRef}
              cx={0}
              cy={0}
              r={5}
              fill="none"
              stroke="#e11d48"
              strokeWidth={1.8}
              filter="url(#smoove-crimson-glow)"
              style={{ opacity: 0 }}
            />
            <circle
              ref={rippleInnerRef}
              cx={0}
              cy={0}
              r={3}
              fill="none"
              stroke="#ffffff"
              strokeWidth={1.1}
              style={{ opacity: 0 }}
            />

            {/* Minimalist Private Jet Silhouette (White body + subtle Red accent, pointing +X) */}
            <g
              ref={planeGroupRef}
              transform="translate(-100, -100)"
              style={{ opacity: 0 }}
              filter="url(#smoove-plane-glow)"
            >
              <g transform="scale(1.45)">
                <path
                  d="M 10.5 0 C 8.4 -1.05 4.8 -1.25 1.8 -1.25 L -3.1 -8.6 L -5.2 -8.6 L -2.1 -1.15 L -6.8 -0.95 L -9.1 -3.9 L -10.5 -3.9 L -9.2 0 L -10.5 3.9 L -9.1 3.9 L -6.8 0.95 L -2.1 1.15 L -5.2 8.6 L -3.1 8.6 L 1.8 1.25 C 4.8 1.25 8.4 1.05 10.5 0 Z"
                  fill="#ffffff"
                />
                <path
                  d="M -8.6 0 L 5.2 0"
                  stroke="#e11d48"
                  strokeWidth={1.15}
                  strokeLinecap="round"
                />
              </g>
            </g>
          </g>

          {/* Featured Hub Pins */}
          <g>
            {projectedPins.map((pin, idx) => {
              const isPinFocused = focusedPinId === pin.id;
              return (
                <g
                  key={pin.id}
                  transform={`translate(${pin.x}, ${pin.y})`}
                  className="cursor-pointer focus:outline-none"
                  tabIndex={0}
                  role="button"
                  aria-label={`Request a ride in ${pin.label}`}
                  onMouseEnter={() => onHoverStateName?.(pin.label)}
                  onMouseLeave={() => onHoverStateName?.(null)}
                  onFocus={() => {
                    setFocusedPinId(pin.id);
                    onHoverStateName?.(pin.label);
                  }}
                  onBlur={() => {
                    setFocusedPinId(null);
                    onHoverStateName?.(null);
                  }}
                  onClick={() => handlePinClick(pin)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handlePinClick(pin);
                    }
                  }}
                >
                  {isPinFocused && (
                    <circle
                      r={13}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth={1.6}
                    />
                  )}
                  <circle
                    r={9}
                    fill="none"
                    stroke="#ff4d6d"
                    strokeWidth={1.5}
                    className="map-beacon-ring"
                    style={{
                      animationDuration: "4.2s",
                      animationDelay: `${idx * 1.4}s`,
                      animationPlayState: animPlayState,
                    }}
                  />
                  <circle r={9} fill="rgba(225, 29, 72, 0.25)" />
                  <circle
                    r={4.8}
                    fill="#e11d48"
                    stroke="#ffffff"
                    strokeWidth={1.7}
                    filter="url(#smoove-crimson-glow)"
                  />
                  <text
                    x={pin.labelDx}
                    y={pin.labelDy}
                    textAnchor={pin.textAnchor}
                    className="pointer-events-none select-none"
                    style={{
                      fontFamily: '"Fjalla One", sans-serif',
                      fontSize: "15px",
                      letterSpacing: "0.14em",
                      fill: "#ffffff",
                      paintOrder: "stroke",
                      stroke: "rgba(0, 0, 0, 0.9)",
                      strokeWidth: "4.5px",
                      strokeLinejoin: "round",
                    }}
                  >
                    {pin.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Destination Label Chip (shown on arrival, or immediately under prefers-reduced-motion) */}
        {activeTarget && activeTarget.arrived && chipStyle && (
          <div
            style={chipStyle}
            className="absolute z-20 flex flex-wrap items-center justify-center gap-1.5 max-w-[calc(100%-16px)] rounded-full bg-[#0b0b10]/95 backdrop-blur-md border border-white/20 pl-3 pr-1.5 py-1.5 shadow-[0_14px_36px_rgba(0,0,0,0.85)]"
          >
            <span className="w-2 h-2 rounded-full bg-[#b3122e] shrink-0" aria-hidden="true" />
            <span className="font-heading uppercase tracking-[0.08em] text-xs sm:text-sm text-white pr-0.5 truncate max-w-[140px] sm:max-w-none">
              {activeTarget.label}
            </span>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleChipRequestClick();
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#b3122e] hover:bg-[#c81635] text-white font-sans font-semibold text-[11px] sm:text-xs tracking-[0.04em] normal-case leading-none px-3 py-2 min-h-[32px] transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Request a ride</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setActiveTarget(null)}
              aria-label={`Dismiss ${activeTarget.label}`}
              className="w-7 h-7 rounded-full font-sans tracking-normal leading-none flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        </div>
      </div>

      {/* Subtle swipe hint on mobile */}
      <p className="sm:hidden mt-3 text-center font-sans text-[11px] uppercase tracking-[0.18em] text-zinc-500">
        Swipe map to explore all 50 states
      </p>

      {/* Screen-reader live announcement on arrival */}
      <div className="sr-only" aria-live="polite">
        {activeTarget?.arrived
          ? `${activeTarget.label} selected. Use Request a ride to prefill the reservation form.`
          : ""}
      </div>
    </div>
  );
};

export default USCoverageMap;
