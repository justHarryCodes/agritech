// Shared vocabulary for the marketplace. Database columns store the keys.

export type ProductKey = "PALM_OIL" | "PALM_FRUIT";

export type Commodity = {
  key: string;
  name: string;
  short: string;
  live: boolean; // false = shown faded as "coming soon"
  bg: string;
  ink: string;
  regions: string;
  /** example price per tonne in naira, used on the public landing page */
  examplePrice?: number;
  /** transparent cut-out in /public/images/products (falls back to an illustration) */
  image?: string;
  /** photo used as the default picture for listings without photos */
  photo?: string;
};

export const COMMODITIES: Commodity[] = [
  { key: "PALM_OIL", name: "Palm Oil", short: "CPO", live: true, bg: "#6E1F3F", ink: "#EDE383", regions: "Edo · Delta · Cross River", examplePrice: 1_650_000, image: "/images/products/palm-oil-drip.webp", photo: "/images/photos/palm-oil-spoon.webp" },
  { key: "PALM_FRUIT", name: "Palm Fruit", short: "FFB", live: true, bg: "#C9402A", ink: "#EDE383", regions: "Imo · Akwa Ibom · Ondo", examplePrice: 240_000, image: "/images/products/palm-fruits-loose.webp", photo: "/images/photos/ffb-bunch.webp" },
  { key: "CASSAVA", name: "Cassava", short: "Tubers", live: false, bg: "#C9A86A", ink: "#365004", regions: "Ogun · Oyo · Benue", image: "/images/products/cassava-basket.webp" },
  { key: "MAIZE", name: "Maize", short: "Yellow", live: false, bg: "#E8C33A", ink: "#365004", regions: "Kaduna · Niger · Kano", image: "/images/products/maize-cobs.webp" },
  { key: "COCOA", name: "Cocoa", short: "Beans", live: false, bg: "#8B4A2B", ink: "#EDE383", regions: "Ondo · Cross River · Osun", image: "/images/products/cocoa-group.webp" },
  { key: "RICE", name: "Rice", short: "Paddy", live: false, bg: "#D9B97A", ink: "#365004", regions: "Kebbi · Ebonyi · Niger", image: "/images/products/rice-sack.webp" },
  { key: "SOYBEAN", name: "Soybeans", short: "Beans", live: false, bg: "#8DB63C", ink: "#365004", regions: "Benue · Kaduna · Niger", image: "/images/products/soybeans.webp" },
  { key: "TOMATO", name: "Tomatoes", short: "Fresh", live: false, bg: "#E8871E", ink: "#365004", regions: "Kano · Kaduna · Plateau", image: "/images/products/tomatoes.webp" },
];

export const LIVE_PRODUCTS = COMMODITIES.filter((c) => c.live) as (Commodity & { key: ProductKey })[];

export function productName(key: string) {
  return COMMODITIES.find((c) => c.key === key)?.name ?? key;
}

export const GRADES = {
  PALM_OIL: [
    { key: "A", label: "A · Special", hint: "FFA ≤ 3%" },
    { key: "B", label: "B · Standard", hint: "FFA ≤ 5%" },
    { key: "C", label: "C · Technical", hint: "FFA > 5%" },
  ],
  PALM_FRUIT: [
    { key: "A", label: "A · Tenera ripe", hint: "≥ 90% ripe" },
    { key: "B", label: "B · Mixed", hint: "≥ 75% ripe" },
    { key: "C", label: "C · Under-ripe", hint: "< 75% ripe" },
  ],
} as const;

export const UNITS = {
  TONNE: { label: "tonne", short: "t" },
  DRUM: { label: "drum (200 L)", short: "drum" },
  KEG: { label: "keg (25 L)", short: "keg" },
} as const;
export type UnitKey = keyof typeof UNITS;

export const UNITS_FOR: Record<ProductKey, UnitKey[]> = {
  PALM_OIL: ["TONNE", "DRUM", "KEG"],
  PALM_FRUIT: ["TONNE"],
};

export function unitShort(key: string) {
  return UNITS[key as UnitKey]?.short ?? key.toLowerCase();
}

export const SELLER_TYPES = [
  { key: "FARMER", label: "Farmer", hint: "I grow and sell palm fruit (FFB)" },
  { key: "MILL", label: "Mill", hint: "I process and sell palm oil" },
] as const;

export const BUYER_TYPES = [
  { key: "TRADER", label: "Trader" },
  { key: "REFINER", label: "Refiner" },
  { key: "MILL_OWNER", label: "Mill owner" },
  { key: "SOAP_MAKER", label: "Soap maker" },
  { key: "OTHER", label: "Other" },
] as const;

export function businessTypeLabel(key?: string | null) {
  return (
    [...SELLER_TYPES, ...BUYER_TYPES].find((t) => t.key === key)?.label ?? "—"
  );
}

export const ID_TYPES = [
  { key: "NIN", label: "NIN slip / card" },
  { key: "VOTERS_CARD", label: "Voter's card" },
  { key: "DRIVERS_LICENCE", label: "Driver's licence" },
  { key: "PASSPORT", label: "International passport" },
] as const;

export const NG_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT", "Gombe", "Imo",
  "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa",
  "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba",
  "Yobe", "Zamfara",
];

export const ORDER_STATUS: Record<string, { label: string; tone: "moss" | "flax" | "tomato" | "muted" }> = {
  REQUESTED: { label: "Requested", tone: "flax" },
  ACCEPTED: { label: "Accepted · awaiting payment", tone: "flax" },
  FUNDED: { label: "Paid into escrow", tone: "moss" },
  DISPATCHED: { label: "Dispatched", tone: "moss" },
  DELIVERED: { label: "Delivered", tone: "moss" },
  COMPLETED: { label: "Completed", tone: "moss" },
  DECLINED: { label: "Declined", tone: "muted" },
  CANCELLED: { label: "Cancelled", tone: "muted" },
  DISPUTED: { label: "In dispute", tone: "tomato" },
  REFUNDED: { label: "Refunded", tone: "muted" },
};

/** The happy path, used to draw the order timeline. */
export const ORDER_FLOW = ["REQUESTED", "ACCEPTED", "FUNDED", "DISPATCHED", "DELIVERED", "COMPLETED"];

export const LISTING_STATUS: Record<string, string> = {
  ACTIVE: "Live",
  PAUSED: "Paused",
  SOLD: "Sold",
  REMOVED: "Removed",
};

export function escrowFeePercent() {
  const n = Number(process.env.ESCROW_FEE_PERCENT ?? "1.5");
  return Number.isFinite(n) && n >= 0 ? n : 1.5;
}
