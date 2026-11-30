import type { RecordDto } from "@/lib/types";

export interface DishData extends Record<string, unknown> {
  recordType: "dish";
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  vegetarian: boolean;
  spiceLevel: number;
}

export interface LittleWokDish {
  id: string;
  createdAt: string;
  updatedAt: string;
  data: DishData;
}

export interface CartLine {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
}

export const DISH_IMAGES = [
  { src: "/little-wok/chili-noodles.png", label: "Chili garlic noodles" },
  { src: "/little-wok/dumplings.png", label: "Pan-seared dumplings" },
  { src: "/little-wok/mapo-tofu.png", label: "Mapo tofu" },
  { src: "/little-wok/fried-rice.png", label: "Vegetable fried rice" },
  { src: "/little-wok/scallion-pancakes.png", label: "Scallion pancakes" },
] as const;

const fallbackImage = DISH_IMAGES[0].src;

function asObject(value: unknown): Record<string, unknown> | null {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function safeImagePath(value: unknown): string {
  return typeof value === "string" && DISH_IMAGES.some((image) => image.src === value)
    ? value
    : fallbackImage;
}

function stringValue(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

export function parseDishRecord(record: RecordDto): LittleWokDish | null {
  const source = asObject(record.data);
  if (!source || source.recordType !== "dish") return null;

  const price = typeof source.price === "number" ? source.price : Number(source.price);
  const name = stringValue(source.name ?? source.title ?? source.label, "Untitled dish");
  if (!Number.isFinite(price) || price <= 0) return null;

  const spice = typeof source.spiceLevel === "number" ? source.spiceLevel : Number(source.spiceLevel ?? 0);
  return {
    id: record.id,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    data: {
      ...source,
      recordType: "dish",
      name,
      description: stringValue(source.description, "Made fresh in Vojta's little kitchen."),
      price,
      category: stringValue(source.category, "From the wok"),
      imageUrl: safeImagePath(source.imageUrl),
      vegetarian: source.vegetarian === true,
      spiceLevel: Number.isFinite(spice) ? Math.min(3, Math.max(0, spice)) : 0,
    },
  };
}

export function isOrderRecord(record: RecordDto): boolean {
  const source = asObject(record.data);
  return source?.recordType === "order";
}

export function getOrderDetails(record: RecordDto): { itemCount: number; total: number } {
  const source = asObject(record.data);
  const items = Array.isArray(source?.items) ? source.items : [];
  const itemCount = items.reduce((sum, item) => {
    const row = asObject(item);
    const quantity = Number(row?.quantity ?? 0);
    return sum + (Number.isFinite(quantity) && quantity > 0 ? quantity : 0);
  }, 0);
  const total = Number(source?.total ?? 0);
  return { itemCount, total: Number.isFinite(total) && total >= 0 ? total : 0 };
}

export const SAMPLE_DISHES: DishData[] = [
  {
    recordType: "dish",
    name: "Chili garlic noodles",
    description: "Springy noodles, house chili oil, scallions, sesame and a little garlic magic.",
    price: 189,
    category: "From the wok",
    imageUrl: "/little-wok/chili-noodles.png",
    vegetarian: true,
    spiceLevel: 2,
    popular: true,
  },
  {
    recordType: "dish",
    name: "Pan-seared dumplings",
    description: "Golden bottoms, soft tops, served with a bright soy and rice-vinegar dip.",
    price: 159,
    category: "Little bites",
    imageUrl: "/little-wok/dumplings.png",
    vegetarian: false,
    spiceLevel: 0,
  },
  {
    recordType: "dish",
    name: "Mapo tofu bowl",
    description: "Silky tofu in a warming Sichuan bean sauce, finished with scallions and rice.",
    price: 205,
    category: "From the wok",
    imageUrl: "/little-wok/mapo-tofu.png",
    vegetarian: true,
    spiceLevel: 3,
  },
  {
    recordType: "dish",
    name: "Garden fried rice",
    description: "Wok-tossed rice with crisp vegetables, egg, sesame and fresh herbs.",
    price: 175,
    category: "Rice & bowls",
    imageUrl: "/little-wok/fried-rice.png",
    vegetarian: true,
    spiceLevel: 0,
  },
  {
    recordType: "dish",
    name: "Scallion pancakes",
    description: "Crispy, flaky layers with fragrant spring onion and a house dipping sauce.",
    price: 119,
    category: "Little bites",
    imageUrl: "/little-wok/scallion-pancakes.png",
    vegetarian: true,
    spiceLevel: 0,
  },
];

export function formatKronor(value: number): string {
  return new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 }).format(value);
}
