import { useMemo, useState } from "react";
import { geoAlbersUsa, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import statesAtlas from "us-atlas/states-albers-10m.json";
import {
  COVERAGE_HUBS,
  FEATURED_HUB_FIPS,
  FEATURED_PINS,
  STATE_INFO_BY_FIPS,
  getHubForStateFips,
  type CoverageRegionId,
} from "@/data/coverageHubs";

interface USCoverageMapProps {
  activeRegion: CoverageRegionId | null;
  onHoverRegion: (region: CoverageRegionId | null) => void;
  onSelectState: (fips: string, stateName: string) => void;
  onSelectPin: (regionId: Extract<CoverageRegionId, "tri-state" | "atlanta" | "miami">) => void;
}

interface StatePathItem {
  fips: string;
  name: string;
  abbr: string;
  d: string;
}

interface RouteArcSpec {
  id: string;
  from: [number, number];
  to: [number, number];
  curveLift: number;
  kind: "hub" | "nationwide";
  regions: CoverageRegionId[];
}

const ROUTE_ARCS: RouteArcSpec[] = [
  // Primary East Coast hub corridors
  {
    id: "ny-atl",
    from: [-74.006, 40.7128],
    to: [-84.388, 33.749],
    curveLift: 42,
    kind: "hub",
    regions: ["tri-state", "atlanta"],
  },
  {
    id: "atl-mia",
    from: [-84.388, 33.749],
    to: [-80.1918, 25.7617],
    curveLift: 36,
    kind: "hub",
    regions: ["atlanta", "miami"],
  },
  {
    id: "ny-mia",
    from: [-74.006, 40.7128],
    to: [-80.1918, 25.7617],
    curveLift: -54,
    kind: "hub",
    regions: ["tri-state", "miami"],
  },
  // Nationwide reach trails radiating westward across the US
  {
    id: "ny-midwest",
    from: [-74.006, 40.7128],
    to: [-87.6298, 41.8781],
    curveLift: 48,
    kind: "nationwide",
    regions: ["tri-state", "nationwide", "international"],
  },
  {
    id: "ny-nw",
    from: [-74.006, 40.7128],
    to: [-122.3321, 47.6062],
    curveLift: 105,
    kind: "nationwide",
    regions: ["tri-state", "nationwide", "international"],
  },
  {
    id: "atl-sw",
    from: [-84.388, 33.749],
    to: [-96.797, 32.7767],
    curveLift: 44,
    kind: "nationwide",
    regions: ["atlanta", "nationwide", "international"],
  },
  {
    id: "atl-west",
    from: [-84.388, 33.749],
    to: [-118.2437, 34.0522],
    curveLift: 92,
    kind: "nationwide",
    regions: ["atlanta", "nationwide", "international"],
  },
  {
    id: "mia-mountain",
    from: [-80.1918, 25.7617],
    to: [-104.9903, 39.7392],
    curveLift: 74,
    kind: "nationwide",
    regions: ["miami", "nationwide", "international"],
  },
];

function buildQuadraticArc(
  start: [number, number],
  end: [number, number],
  lift: number
): string {
  const mx = (start[0] + end[0]) / 2;
  const my = (start[1] + end[1]) / 2;
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const len = Math.hypot(dx, dy) || 1;
  // Perpendicular unit normal so curves bow smoothly upward/outward
  const nx = -dy / len;
  const ny = dx / len;
  // Ensure positive lift bends upward (negative Y) for east->west routes
  const sign = ny > 0 ? -1 : 1;
  const cx = mx + nx * lift * sign;
  const cy = my + ny * lift * sign;
  return `M ${start[0].toFixed(1)} ${start[1].toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${end[0].toFixed(1)} ${end[1].toFixed(1)}`;
}

const USCoverageMap = ({
  activeRegion,
  onHoverRegion,
  onSelectState,
  onSelectPin,
}: USCoverageMapProps) => {
  const [hoveredFips, setHoveredFips] = useState<string | null>(null);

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
        return {
          fips,
          name: info.name,
          abbr: info.abbr,
          d,
        };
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
      return {
        ...arc,
        start,
        end,
        d: buildQuadraticArc(start, end, arc.curveLift),
      };
    }).filter((a): a is NonNullable<typeof a> => a !== null);
  }, [projection]);

  const activeHubConfig = useMemo(
    () => COVERAGE_HUBS.find((h) => h.id === activeRegion) ?? null,
    [activeRegion]
  );

  const isStateHighlighted = (
    fips: string
  ): "primary" | "nationwide" | "featured" | "base" => {
    if (hoveredFips === fips) return "primary";
    if (activeHubConfig) {
      if (activeHubConfig.stateFips === "all") return "nationwide";
      if (activeHubConfig.stateFips.includes(fips)) return "primary";
    }
    if (FEATURED_HUB_FIPS.has(fips)) return "featured";
    return "base";
  };

  const liveReadout = useMemo(() => {
    if (hoveredFips && STATE_INFO_BY_FIPS[hoveredFips]) {
      const state = STATE_INFO_BY_FIPS[hoveredFips];
      const hub = getHubForStateFips(hoveredFips);
      if (hub === "tri-state") return `${state.name} — Featured Hub (Tri-State)`;
      if (hub === "atlanta") return `${state.name} — Featured Hub (Atlanta)`;
      if (hub === "miami") return `${state.name} — Featured Hub (Miami)`;
      return `${state.name} — Nationwide Service · Click to request`;
    }
    if (activeHubConfig) {
      return `${activeHubConfig.label} — ${activeHubConfig.subtitle}`;
    }
    return "All 50 states active — click any state or hub to request a ride";
  }, [hoveredFips, activeHubConfig]);

  const isNationwideActive =
    activeRegion === "nationwide" || activeRegion === "international";

  return (
    <div className="relative w-full overflow-hidden rounded-2xl bg-gradient-to-b from-[#17171f] via-[#111117] to-[#0b0b10] border border-white/15 shadow-[0_28px_80px_rgba(0,0,0,0.65)]">
      {/* Airy luminous top-center + east-coast ambient spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 52% 46%, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0) 68%), radial-gradient(circle at 80% 52%, rgba(220, 38, 68, 0.22) 0%, rgba(179, 18, 46, 0.05) 36%, rgba(7, 7, 10, 0) 66%)",
        }}
      />

      {/* Floating Top Telemetry Strip */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5">
        <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 backdrop-blur-sm">
          <span className="w-2 h-2 rounded-full bg-[#e11d48] shadow-[0_0_8px_#e11d48]" />
          <span className="text-[11px] font-sans text-white/90 tracking-wide">
            {liveReadout}
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-5 text-[11px] font-sans text-zinc-300">
          <span className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#d91a3c]/65 border border-[#ff4d6d]" />
            Featured Hubs
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#2c2c38] border border-white/30" />
            All 50 States
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-[2px] bg-[#ff4d6d] rounded-full" />
            Nationwide Routes
          </span>
        </div>
      </div>

      {/* Panoramic Full-Width Horizontal SVG Stage */}
      <div className="relative z-10 w-full px-2 sm:px-6 lg:px-10 py-2 sm:py-4">
        <svg
          viewBox="0 0 975 610"
          role="img"
          aria-label="Panoramic interactive map of the United States showing nationwide chauffeur service across all 50 states with animated routes from featured hubs in the Tri-State, Atlanta, and Miami"
          className="w-full h-auto max-h-[540px] mx-auto block select-none"
        >
          <defs>
            {/* Subtle lightweight cartographic dot grid */}
            <pattern
              id="smoove-map-dots"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="0.9" fill="rgba(255,255,255,0.09)" />
            </pattern>

            {/* Soft luminous glow for active arcs & pins */}
            <filter id="smoove-crimson-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Dot-matrix backdrop */}
          <rect
            x="0"
            y="0"
            width="975"
            height="610"
            fill="url(#smoove-map-dots)"
            opacity="0.7"
          />

          {/* 50 States Layer — crisp, bright silver-graphite tones */}
          <g>
            {statePaths.map((state) => {
              const tone = isStateHighlighted(state.fips);
              let fill = "#282833";
              let stroke = "rgba(255, 255, 255, 0.22)";
              let strokeWidth = 0.95;

              if (tone === "featured") {
                fill = "rgba(204, 24, 56, 0.44)";
                stroke = "rgba(255, 92, 120, 0.8)";
                strokeWidth = 1.25;
              } else if (tone === "nationwide") {
                fill = FEATURED_HUB_FIPS.has(state.fips)
                  ? "rgba(217, 26, 60, 0.72)"
                  : "rgba(204, 24, 56, 0.28)";
                stroke = "rgba(255, 255, 255, 0.34)";
                strokeWidth = 1.05;
              } else if (tone === "primary") {
                fill = "#c81635";
                stroke = "rgba(255, 255, 255, 0.85)";
                strokeWidth = 1.5;
              }

              return (
                <path
                  key={state.fips}
                  d={state.d}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  strokeLinejoin="round"
                  className="cursor-pointer transition-[fill,stroke] duration-200 focus:outline-none"
                  tabIndex={0}
                  role="button"
                  aria-label={`Request a ride in ${state.name}`}
                  onMouseEnter={() => {
                    setHoveredFips(state.fips);
                    onHoverRegion(getHubForStateFips(state.fips));
                  }}
                  onMouseLeave={() => {
                    setHoveredFips(null);
                    onHoverRegion(null);
                  }}
                  onFocus={() => {
                    setHoveredFips(state.fips);
                    onHoverRegion(getHubForStateFips(state.fips));
                  }}
                  onBlur={() => {
                    setHoveredFips(null);
                    onHoverRegion(null);
                  }}
                  onClick={() => onSelectState(state.fips, state.name)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectState(state.fips, state.name);
                    }
                  }}
                >
                  <title>{state.name}</title>
                </path>
              );
            })}
          </g>

          {/* Animated Curved Route Arcs */}
          <g className="pointer-events-none">
            {projectedArcs.map((arc) => {
              const isHubArc = arc.kind === "hub";
              const isHighlighted =
                activeRegion !== null && arc.regions.includes(activeRegion);

              const baseStroke = isHubArc
                ? isHighlighted || !activeRegion
                  ? "rgba(255, 77, 109, 0.45)"
                  : "rgba(255, 77, 109, 0.16)"
                : isNationwideActive || isHighlighted
                  ? "rgba(255, 110, 134, 0.42)"
                  : "rgba(255, 255, 255, 0.16)";

              const flowStroke = isHubArc
                ? "#ff6b84"
                : isNationwideActive || isHighlighted
                  ? "#ff6b84"
                  : "rgba(255, 255, 255, 0.48)";

              return (
                <g key={arc.id}>
                  {/* Subtle solid guide arc */}
                  <path
                    d={arc.d}
                    fill="none"
                    stroke={baseStroke}
                    strokeWidth={isHubArc ? 1.8 : 1.15}
                    className="transition-[stroke] duration-300"
                  />
                  {/* Animated flowing light-dash overlay */}
                  <path
                    d={arc.d}
                    fill="none"
                    stroke={flowStroke}
                    strokeWidth={isHubArc ? 2 : 1.25}
                    strokeLinecap="round"
                    filter={isHubArc ? "url(#smoove-crimson-glow)" : undefined}
                    className={isHubArc ? "map-arc-flow" : "map-arc-flow-slow"}
                  />
                  {/* Subtle destination dot for westward nationwide reach arcs */}
                  {!isHubArc && (
                    <circle
                      cx={arc.end[0]}
                      cy={arc.end[1]}
                      r={isNationwideActive || isHighlighted ? 3.5 : 2.5}
                      fill={isNationwideActive || isHighlighted ? "#ff4d6d" : "rgba(255,255,255,0.65)"}
                      className="transition-all duration-200"
                    />
                  )}
                </g>
              );
            })}
          </g>

          {/* Featured Hub Beacons & Crisp Labels */}
          <g>
            {projectedPins.map((pin) => {
              const isActive =
                activeRegion === pin.id || isNationwideActive;

              return (
                <g
                  key={pin.id}
                  transform={`translate(${pin.x}, ${pin.y})`}
                  className="cursor-pointer"
                  onMouseEnter={() => onHoverRegion(pin.id)}
                  onMouseLeave={() => onHoverRegion(null)}
                  onClick={() => onSelectPin(pin.id)}
                >
                  {/* Animated radar pulse ring */}
                  <circle
                    r={9}
                    fill="none"
                    stroke="#ff4d6d"
                    strokeWidth={1.6}
                    className="map-beacon-ring"
                  />
                  {/* Soft static halo */}
                  <circle
                    r={isActive ? 13 : 9.5}
                    fill="rgba(225, 29, 72, 0.28)"
                    className="transition-all duration-200"
                  />
                  {/* Core pin */}
                  <circle
                    r={isActive ? 5.8 : 4.8}
                    fill="#e11d48"
                    stroke="#ffffff"
                    strokeWidth={1.8}
                    filter="url(#smoove-crimson-glow)"
                    className="transition-all duration-200"
                  />
                  {/* Crisp uppercase Fjalla One label */}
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
                      stroke: "rgba(11, 11, 16, 0.92)",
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
      </div>
    </div>
  );
};

export default USCoverageMap;
