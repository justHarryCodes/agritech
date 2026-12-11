// Edit the brand, links and credit here.
export const BRAND = "AGRITECH";
export const TAGLINE = "Where buyers meet farmers.";

// Point this at your waitlist form (Tally, Google Form, Typeform, etc.).
// "#join" just scrolls to the footer until you have one.
export const WAITLIST_URL = "#join";

// Order matters: Products = section 1, Deals = section 2, Farmers = section 3
export const NAV = [
  { label: "Products", id: "products" },
  { label: "Deals", id: "deals" },
  { label: "Farmers", id: "farmers" },
] as const;

export const SOCIALS = [
  { label: "X", href: "#" },
  { label: "Telegram", href: "#" },
  { label: "Discord", href: "#" },
  { label: "GitHub", href: "#" },
] as const;
