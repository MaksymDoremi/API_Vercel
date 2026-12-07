import type { JsonValue, RecordDto } from "@/lib/types";

const PADDOCK_SERIES = {
  f1: "Formula 1",
  wec: "WEC",
  wrc: "WRC",
  motogp: "MotoGP",
  gtwc: "GT World Challenge",
  dtm: "DTM",
} as const;

export const PADDOCK_CATEGORIES = Object.values(PADDOCK_SERIES);
export type PaddockKind = "driver" | "team";
export type PaddockSeries = keyof typeof PADDOCK_SERIES;

export type PaddockEntryData = {
  slug: string;
  series: PaddockSeries;
  type: PaddockKind;
  name: string;
  subtitle: string;
  number: string;
  symbol: string;
  accent: string;
  image?: string;
  imageSource?: string;
  team?: string;
  country?: string;
  description?: string;
};

interface PaddockRecordData {
  slug: string;
  recordType: PaddockKind;
  category: string;
  name: string;
  subtitle: string;
  team: string;
  number: string;
  symbol: string;
  country: string;
  imageUrl: string;
  imageSource: string;
  description: string;
  teamColor: string;
}

const DEFAULT_ACCENT = "#d4ff36";

export type PaddockRecord = Omit<RecordDto, "data"> & { data: PaddockRecordData };

function isJsonObject(value: JsonValue): value is { [key: string]: JsonValue } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asText(value: JsonValue | undefined): string {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

function normalizeCategory(value: string): string {
  const normalized = value.trim().toLocaleLowerCase("en");
  if (normalized === "f1" || normalized.includes("formula 1") || normalized.includes("formula one")) return "Formula 1";
  if (normalized === "wec" || normalized.includes("endurance")) return "WEC";
  if (normalized === "wrc" || normalized.includes("rally")) return "WRC";
  if (normalized === "motogp" || normalized.includes("moto gp")) return "MotoGP";
  if (normalized === "gtwc" || normalized.includes("gt world challenge")) return "GT World Challenge";
  if (normalized === "dtm" || normalized.includes("touring car")) return "DTM";
  return value.trim() || "Other";
}

export function parsePaddockRecord(record: RecordDto): PaddockRecord | null {
  if (!isJsonObject(record.data)) return null;

  const source = record.data;
  const rawKind = asText(source.recordType ?? source.kind ?? source.type).toLocaleLowerCase("en");
  const recordType: PaddockKind = source.type === "team" || source.type === "driver"
    ? source.type
    : rawKind.includes("team") || source.isTeam === true ? "team" : "driver";
  const name = asText(source.name ?? source.fullName ?? source.title ?? source.label ?? source.teamName).trim();
  if (!name) return null;

  const category = normalizeCategory(
    asText(source.series ?? source.category ?? source.championship ?? source.competition),
  );
  const color = asText(source.accent ?? source.teamColor ?? source.color).trim();
  const team = asText(source.team ?? source.teamName ?? source["constructor"]);
  const country = asText(source.country ?? source.nationality);

  return {
    ...record,
    data: {
      slug: typeof source.slug === "string" ? source.slug.trim() : "",
      recordType,
      category,
      name,
      subtitle: typeof source.subtitle === "string" ? source.subtitle.trim() : team || country,
      team,
      number: asText(source.number ?? source.racingNumber ?? source.carNumber),
      symbol: asText(source.symbol).trim() || paddockInitials(name),
      country,
      imageUrl: safePaddockImageUrl(asText(source.image ?? source.imageUrl ?? source.photoUrl), true) ?? "",
      imageSource: safePaddockImageUrl(asText(source.imageSource)) ?? "",
      description: asText(source.description ?? source.bio),
      teamColor: /^#[\da-f]{6}$/i.test(color) ? color : DEFAULT_ACCENT,
    },
  };
}

export function paddockSeriesId(category: string): PaddockSeries | undefined {
  return (Object.keys(PADDOCK_SERIES) as PaddockSeries[]).find((series) => PADDOCK_SERIES[series] === category);
}

export function safePaddockImageUrl(value: string, allowLegacyHttp = false): string | null {
  try {
    const url = new URL(value);
    const allowedProtocol = url.protocol === "https:" || (allowLegacyHttp && url.protocol === "http:");
    return allowedProtocol && !url.username && !url.password ? url.toString() : null;
  } catch {
    return null;
  }
}

export function paddockInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toLocaleUpperCase("en");
}
