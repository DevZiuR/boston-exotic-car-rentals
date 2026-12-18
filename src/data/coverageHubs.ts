export type CoverageRegionId =
  | "tri-state"
  | "atlanta"
  | "miami"
  | "nationwide"
  | "international";

export interface CoverageHubItem {
  id: CoverageRegionId;
  label: string;
  subtitle: string;
  badge?: string;
  /** FIPS codes highlighted on the US map when this row is hovered/active */
  stateFips: string[] | "all";
  /** Values sent to the reservation form when clicked */
  prefill: {
    city: string;
    customCity?: string;
  };
}

export interface FeaturedPin {
  id: Extract<CoverageRegionId, "tri-state" | "atlanta" | "miami">;
  label: string;
  coordinates: [number, number]; // [lng, lat]
  labelDx: number;
  labelDy: number;
  textAnchor: "start" | "end";
}

export const COVERAGE_HUBS: CoverageHubItem[] = [
  {
    id: "tri-state",
    label: "Tri-State",
    subtitle: "New York, New Jersey, Connecticut & Pennsylvania",
    badge: "Featured",
    stateFips: ["36", "34", "09", "42"],
    prefill: { city: "Tri-State" },
  },
  {
    id: "atlanta",
    label: "Atlanta",
    subtitle: "Metro Atlanta & Georgia",
    badge: "Featured",
    stateFips: ["13"],
    prefill: { city: "Atlanta" },
  },
  {
    id: "miami",
    label: "Miami",
    subtitle: "Miami & South Florida",
    badge: "Featured",
    stateFips: ["12"],
    prefill: { city: "Miami" },
  },
  {
    id: "nationwide",
    label: "All 50 US States",
    subtitle: "Nationwide chauffeur service across every state",
    stateFips: "all",
    prefill: { city: "Other City" },
  },
  {
    id: "international",
    label: "International",
    subtitle: "Available internationally on request",
    stateFips: "all",
    prefill: { city: "Other City", customCity: "International" },
  },
];

export const FEATURED_HUB_FIPS = new Set(["36", "34", "09", "42", "13", "12"]);

export const FEATURED_PINS: FeaturedPin[] = [
  {
    id: "tri-state",
    label: "TRI-STATE",
    coordinates: [-74.006, 40.7128],
    labelDx: 11,
    labelDy: 16,
    textAnchor: "start",
  },
  {
    id: "atlanta",
    label: "ATLANTA",
    coordinates: [-84.388, 33.749],
    labelDx: -14,
    labelDy: 4,
    textAnchor: "end",
  },
  {
    id: "miami",
    label: "MIAMI",
    coordinates: [-80.1918, 25.7617],
    labelDx: 14,
    labelDy: 4,
    textAnchor: "start",
  },
];

export const STATE_INFO_BY_FIPS: Record<string, { name: string; abbr: string }> = {
  "01": { name: "Alabama", abbr: "AL" },
  "02": { name: "Alaska", abbr: "AK" },
  "04": { name: "Arizona", abbr: "AZ" },
  "05": { name: "Arkansas", abbr: "AR" },
  "06": { name: "California", abbr: "CA" },
  "08": { name: "Colorado", abbr: "CO" },
  "09": { name: "Connecticut", abbr: "CT" },
  "10": { name: "Delaware", abbr: "DE" },
  "12": { name: "Florida", abbr: "FL" },
  "13": { name: "Georgia", abbr: "GA" },
  "15": { name: "Hawaii", abbr: "HI" },
  "16": { name: "Idaho", abbr: "ID" },
  "17": { name: "Illinois", abbr: "IL" },
  "18": { name: "Indiana", abbr: "IN" },
  "19": { name: "Iowa", abbr: "IA" },
  "20": { name: "Kansas", abbr: "KS" },
  "21": { name: "Kentucky", abbr: "KY" },
  "22": { name: "Louisiana", abbr: "LA" },
  "23": { name: "Maine", abbr: "ME" },
  "24": { name: "Maryland", abbr: "MD" },
  "25": { name: "Massachusetts", abbr: "MA" },
  "26": { name: "Michigan", abbr: "MI" },
  "27": { name: "Minnesota", abbr: "MN" },
  "28": { name: "Mississippi", abbr: "MS" },
  "29": { name: "Missouri", abbr: "MO" },
  "30": { name: "Montana", abbr: "MT" },
  "31": { name: "Nebraska", abbr: "NE" },
  "32": { name: "Nevada", abbr: "NV" },
  "33": { name: "New Hampshire", abbr: "NH" },
  "34": { name: "New Jersey", abbr: "NJ" },
  "35": { name: "New Mexico", abbr: "NM" },
  "36": { name: "New York", abbr: "NY" },
  "37": { name: "North Carolina", abbr: "NC" },
  "38": { name: "North Dakota", abbr: "ND" },
  "39": { name: "Ohio", abbr: "OH" },
  "40": { name: "Oklahoma", abbr: "OK" },
  "41": { name: "Oregon", abbr: "OR" },
  "42": { name: "Pennsylvania", abbr: "PA" },
  "44": { name: "Rhode Island", abbr: "RI" },
  "45": { name: "South Carolina", abbr: "SC" },
  "46": { name: "South Dakota", abbr: "SD" },
  "47": { name: "Tennessee", abbr: "TN" },
  "48": { name: "Texas", abbr: "TX" },
  "49": { name: "Utah", abbr: "UT" },
  "50": { name: "Vermont", abbr: "VT" },
  "51": { name: "Virginia", abbr: "VA" },
  "53": { name: "Washington", abbr: "WA" },
  "54": { name: "West Virginia", abbr: "WV" },
  "55": { name: "Wisconsin", abbr: "WI" },
  "56": { name: "Wyoming", abbr: "WY" },
};

export const ALL_STATE_ABBREVIATIONS = Object.values(STATE_INFO_BY_FIPS)
  .map((s) => s.abbr)
  .sort();

export function getHubForStateFips(fips: string): CoverageRegionId | null {
  if (["36", "34", "09", "42"].includes(fips)) return "tri-state";
  if (fips === "13") return "atlanta";
  if (fips === "12") return "miami";
  return null;
}
