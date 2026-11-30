import type { JsonValue, RecordDto } from "@/lib/types";

export type DamageLevel = "none" | "minor" | "major";

export interface PriceOffer {
  [key: string]: JsonValue;
  price: number;
  message: string;
  createdAt: string;
  from: string;
}

export interface CarRecordData {
  [key: string]: JsonValue;
  make: string;
  model: string;
  price: number;
  year: number;
  damage: DamageLevel;
  mileage: number | null;
  fuel: string;
  imageUrl: string;
  description: string;
  offers: PriceOffer[];
}

export type CarRecord = Omit<RecordDto, "data"> & { data: CarRecordData };

const damageLevels: DamageLevel[] = ["none", "minor", "major"];

function isJsonObject(value: JsonValue): value is { [key: string]: JsonValue } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPriceOffer(value: JsonValue): value is PriceOffer {
  if (!isJsonObject(value)) return false;
  return (
    typeof value.price === "number" &&
    Number.isFinite(value.price) &&
    typeof value.message === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.from === "string"
  );
}

export function parseCarRecord(record: RecordDto): CarRecord | null {
  if (!isJsonObject(record.data)) return null;
  const data = record.data;
  if (
    typeof data.make !== "string" ||
    typeof data.model !== "string" ||
    typeof data.price !== "number" ||
    !Number.isInteger(data.price) ||
    data.price < 1 ||
    typeof data.year !== "number" ||
    !Number.isInteger(data.year) ||
    typeof data.damage !== "string" ||
    !damageLevels.includes(data.damage as DamageLevel)
  ) {
    return null;
  }

  const mileage = typeof data.mileage === "number" && Number.isFinite(data.mileage) && data.mileage >= 0 ? data.mileage : null;
  const offers = Array.isArray(data.offers) ? data.offers.filter(isPriceOffer) : [];
  const normalizedData: CarRecordData = {
    make: data.make,
    model: data.model,
    price: data.price,
    year: data.year,
    damage: data.damage as DamageLevel,
    mileage,
    fuel: typeof data.fuel === "string" ? data.fuel : "",
    imageUrl: typeof data.imageUrl === "string" ? data.imageUrl : "",
    description: typeof data.description === "string" ? data.description : "",
    offers,
  };

  return { ...record, data: normalizedData };
}

export function safeImageUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat("cs-CZ", {
    style: "currency",
    currency: "CZK",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatMileage(value: number | null): string {
  if (value === null) return "Nájezd neuveden";
  return `${new Intl.NumberFormat("cs-CZ").format(value)} km`;
}

export const damageLabels: Record<DamageLevel, string> = {
  none: "Bez poškození",
  minor: "Drobné poškození",
  major: "Větší poškození",
};
