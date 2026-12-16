// The questions the join flow asks, and the answer we give to each pain point.
// Shared by the browser (to show them) and the server (to check answers).

export type JoinRole = "BUYER" | "SELLER";

export type Choice = { key: string; label: string; hint: string; image?: string; soon?: boolean };

export const ROLE_CHOICES: (Choice & { key: JoinRole })[] = [
  { key: "SELLER", label: "I want to sell", hint: "Reach serious buyers and get paid when your goods arrive.", image: "/images/products/palm-fruits-loose.webp" },
  { key: "BUYER", label: "I want to buy", hint: "Find verified palm oil and fruit at prices you can see.", image: "/images/products/palm-oil-drip.webp" },
];

export const CATEGORY_CHOICES: Record<JoinRole, Choice[]> = {
  SELLER: [
    { key: "PALM_FRUIT", label: "Palm fruit", hint: "I farm or aggregate fresh fruit bunches", image: "/images/products/palm-fruits-loose.webp" },
    { key: "PALM_OIL", label: "Palm oil", hint: "I run a mill or press oil", image: "/images/products/palm-oil-drip.webp" },
    { key: "OTHER", label: "Other crops", hint: "Cassava, maize, rice, cocoa, soybeans, tomatoes", image: "/images/products/rice-sack.webp", soon: true },
  ],
  BUYER: [
    { key: "PALM_OIL", label: "Palm oil", hint: "For trading, refining, soap or food", image: "/images/products/palm-oil-drip.webp" },
    { key: "PALM_FRUIT", label: "Palm fruit", hint: "Fresh fruit bunches for my mill", image: "/images/products/palm-fruits-loose.webp" },
    { key: "OTHER", label: "Other crops", hint: "Cassava, maize, rice, cocoa, soybeans, tomatoes", image: "/images/products/maize-cobs.webp", soon: true },
  ],
};

export type Pain = { key: string; label: string; fixTitle: string; fix: string };

export const PAIN_CHOICES: Record<JoinRole, Pain[]> = {
  SELLER: [
    {
      key: "LOW_PRICE",
      label: "Middlemen pay me too little",
      fixTitle: "Sell straight to the buyer.",
      fix: "Mills, refiners and soap makers buy from you directly. You set your price and see what others are asking, so no agent decides what your harvest is worth.",
    },
    {
      key: "LATE_PAYMENT",
      label: "Buyers pay late, or never",
      fixTitle: "The money is waiting before you load.",
      fix: "Buyers pay into escrow before the goods leave you. When the delivery is confirmed, the money is released to you. No chasing, no IOUs.",
    },
    {
      key: "FINDING_BUYERS",
      label: "Finding buyers takes too long",
      fixTitle: "Buyers come to you.",
      fix: "List once with your quality details and verified buyers across Nigeria can find you, compare and send an order the same day.",
    },
    {
      key: "TRUST",
      label: "I don't trust new buyers",
      fixTitle: "Every buyer has a track record.",
      fix: "See each buyer's completed trades and reviews before you accept. Escrow means you are never the one taking the risk.",
    },
  ],
  BUYER: [
    {
      key: "QUALITY",
      label: "Oil is adulterated or poor quality",
      fixTitle: "Know the grade before you pay.",
      fix: "Every listing shows FFA, moisture, impurities and grade. If what arrives does not match, open a dispute and your money stays held.",
    },
    {
      key: "SCAMS",
      label: "Sellers take money and disappear",
      fixTitle: "Your money is held until delivery.",
      fix: "You pay into escrow, not to the seller. Every seller is ID-checked and verified before they can list. The seller is only paid when you confirm delivery.",
    },
    {
      key: "PRICES",
      label: "Prices change with every agent",
      fixTitle: "One clear price, from the source.",
      fix: "Compare prices from verified farmers and mills side by side, per tonne or per drum, with no agent markup in between.",
    },
    {
      key: "VOLUME",
      label: "Hard to find enough volume",
      fixTitle: "Many sellers, one market.",
      fix: "Filter by state, grade and volume ready, and build your order across several verified sellers in one place.",
    },
  ],
};

export function isRole(v: unknown): v is JoinRole {
  return v === "BUYER" || v === "SELLER";
}

export function categoryLabel(role: JoinRole, key: string) {
  return CATEGORY_CHOICES[role].find((c) => c.key === key)?.label ?? key;
}

export function painFor(role: JoinRole, key: string) {
  return PAIN_CHOICES[role].find((p) => p.key === key);
}
