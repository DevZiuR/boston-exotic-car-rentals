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

  const projectedPins = useMemo(() => {
    const projection = geoAlbersUsa().scale(1300).translate([487.5, 305]);
    return FEATURED_PINS.map((pin) => {
      const point = projection(pin.coordinates);
      return {
        ...pin,
        x: point ? point[0] : 0,
        y: point ? point[1] : 0,
      };
    });
  }, []);

  const activeHubConfig = useMemo(
    () => COVERAGE_HUBS.find((h) => h.id === activeRegion) ?? null,
    [activeRegion]
  );

  const isStateHighlighted = (fips: string): "primary" | "nationwide" | "featured" | "base" => {
    if (hoveredFips === fips) return "primary";
    if (activeHubConfig) {
      if (activeHubConfig.stateFips === "all") return "nationwide";
      if (activeHubConfig.stateFips.includes(fips)) return "primary";
    }
    if (FEATURED_HUB_FIPS.has(fips)) return "featured";
    return "base";
  };

  const statusText = useMemo(() => {
    if (hoveredFips && STATE_INFO_BY_FIPS[hoveredFips]) {
      const state = STATE_INFO_BY_FIPS[hoveredFips];
      const hub = getHubForStateFips(hoveredFips);
      if (hub === "tri-state") return `${state.name} · Featured Hub (Tri-State)`;
      if (hub === "atlanta") return `${state.name} · Featured Hub (Atlanta)`;
      if (hub === "miami") return `${state.name} · Featured Hub (Miami)`;
      return `${state.name} · Nationwide service`;
    }
    if (activeHubConfig) {
      return `${activeHubConfig.label} · ${activeHubConfig.subtitle}`;
    }
    return "Click any state or region to request a ride";
  }, [hoveredFips, activeHubConfig]);

  return (
    <div className="relative w-full rounded-2xl bg-[#111115] border border-white/10 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
      {/* Subtle dark ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 76% 52%, rgba(179, 18, 46, 0.16) 0%, rgba(179, 18, 46, 0.04) 38%, rgba(7, 7, 10, 0) 70%)",
        }}
      />

      {/* Top Overlay Badge */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-4 sm:px-5 pt-4 pb-1">
        <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-300">
          <span className="w-2 h-2 rounded-full bg-[#b3122e]" aria-hidden="true" />
          United States · 50 States
        </span>
        <span className="text-[10px] sm:text-[11px] font-sans text-zinc-400">
          International on request
        </span>
      </div>

      {/* SVG Map Container */}
      <div className="relative z-10 px-2 sm:px-4 pt-2 pb-3">
        <svg
          viewBox="0 0 975 610"
          role="img"
          aria-label="Interactive map of the United States showing nationwide chauffeur coverage across all 50 states with featured hubs in the Tri-State, Atlanta, and Miami"
          className="w-full h-auto block select-none"
        >
          <g>
            {statePaths.map((state) => {
              const tone = isStateHighlighted(state.fips);
              let fill = "#1c1c22";
              let stroke = "rgba(255, 255, 255, 0.14)";
              let strokeWidth = 0.9;

              if (tone === "featured") {
                fill = "rgba(179, 18, 46, 0.34)";
                stroke = "rgba(220, 38, 68, 0.75)";
                strokeWidth = 1.15;
              } else if (tone === "nationwide") {
                fill = FEATURED_HUB_FIPS.has(state.fips)
                  ? "rgba(179, 18, 46, 0.62)"
                  : "rgba(179, 18, 46, 0.24)";
                stroke = "rgba(255, 255, 255, 0.26)";
                strokeWidth = 1;
              } else if (tone === "primary") {
                fill = "#b3122e";
                stroke = "rgba(255, 255, 255, 0.7)";
                strokeWidth = 1.35;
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
                    const hub = getHubForStateFips(state.fips);
                    onHoverRegion(hub);
                  }}
                  onMouseLeave={() => {
                    setHoveredFips(null);
                    onHoverRegion(null);
                  }}
                  onFocus={() => {
                    setHoveredFips(state.fips);
                    const hub = getHubForStateFips(state.fips);
                    onHoverRegion(hub);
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

          {/* Featured Hub Pins & Labels */}
          <g>
            {projectedPins.map((pin) => {
              const isActive =
                activeRegion === pin.id ||
                activeRegion === "nationwide" ||
                activeRegion === "international";

              return (
                <g
                  key={pin.id}
                  transform={`translate(${pin.x}, ${pin.y})`}
                  className="cursor-pointer"
                  onMouseEnter={() => onHoverRegion(pin.id)}
                  onMouseLeave={() => onHoverRegion(null)}
                  onClick={() => onSelectPin(pin.id)}
                >
                  {/* Soft halo ring */}
                  <circle
                    r={isActive ? 13 : 9}
                    fill="rgba(179, 18, 46, 0.28)"
                    className="transition-all duration-200"
                  />
                  {/* Core pin */}
                  <circle
                    r={isActive ? 5.5 : 4.5}
                    fill="#b3122e"
                    stroke="#ffffff"
                    strokeWidth={1.6}
                    className="transition-all duration-200"
                  />
                  {/* Pin label */}
                  <text
                    x={pin.labelDx}
                    y={pin.labelDy}
                    textAnchor={pin.textAnchor}
                    className="pointer-events-none select-none"
                    style={{
                      fontFamily: '"Fjalla One", sans-serif',
                      fontSize: "14px",
                      letterSpacing: "0.14em",
                      fill: isActive ? "#ffffff" : "rgba(255,255,255,0.88)",
                      paintOrder: "stroke",
                      stroke: "rgba(7,7,10,0.92)",
                      strokeWidth: "4px",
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

      {/* Bottom Interactive Readout Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-t border-white/10 bg-black/40">
        <span className="text-xs font-sans text-zinc-300 truncate">
          {statusText}
        </span>
        <span className="inline-flex items-center gap-3 text-[11px] font-sans text-zinc-400 flex-shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#b3122e]/60 border border-[#b3122e]" />
            Featured hubs
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#1c1c22] border border-white/25" />
            All 50 states
          </span>
        </span>
      </div>
    </div>
  );
};

export default USCoverageMap;
