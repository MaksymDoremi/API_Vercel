import type { JsonValue, RecordDto } from "@/lib/types";

export const PADDOCK_CATEGORIES = [
  "Formula 1",
  "WEC",
  "WRC",
  "MotoGP",
  "GT World Challenge",
  "DTM",
] as const;

export type PaddockKind = "driver" | "team";
export type PaddockCategory = (typeof PADDOCK_CATEGORIES)[number];

export interface PaddockRecordData extends Record<string, JsonValue> {
  recordType: PaddockKind;
  category: string;
  name: string;
  team: string;
  number: string;
  country: string;
  imageUrl: string;
  description: string;
  teamColor: string;
}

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
  const recordType: PaddockKind = rawKind.includes("team") || source.isTeam === true ? "team" : "driver";
  const name = asText(source.name ?? source.fullName ?? source.title ?? source.label ?? source.teamName).trim();
  if (!name) return null;

  const category = normalizeCategory(
    asText(source.category ?? source.series ?? source.championship ?? source.competition),
  );
  const color = asText(source.teamColor ?? source.color ?? source.accent);
  const teamColor = /^#[\da-f]{6}$/i.test(color) ? color : "";

  return {
    ...record,
    data: {
      ...source,
      recordType,
      category,
      name,
      team: asText(source.team ?? source.teamName ?? source["constructor"]),
      number: asText(source.number ?? source.racingNumber ?? source.carNumber),
      country: asText(source.country ?? source.nationality),
      imageUrl: asText(source.imageUrl ?? source.photoUrl ?? source.image),
      description: asText(source.description ?? source.bio),
      teamColor,
    },
  };
}

export function safePaddockImageUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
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
