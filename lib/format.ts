import { unitShort } from "./constants";

/** kobo -> "₦1,650,000" */
export function naira(kobo: number, opts: { decimals?: boolean } = {}) {
  const v = kobo / 100;
  return (
    "₦" +
    v.toLocaleString("en-NG", {
      minimumFractionDigits: opts.decimals ? 2 : 0,
      maximumFractionDigits: opts.decimals ? 2 : 0,
    })
  );
}

export function perUnit(kobo: number, unit: string) {
  return `${naira(kobo)}/${unitShort(unit)}`;
}

export function qty(n: number, unit: string) {
  const s = Number.isInteger(n) ? n.toString() : n.toFixed(1);
  return `${s} ${unitShort(unit)}`;
}

export function dateShort(d: Date | string) {
  return new Date(d).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
}

export function dateTime(d: Date | string) {
  return new Date(d).toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Show only the last 3 digits of a phone number. */
export function maskPhone(phone: string) {
  return phone.slice(0, 4) + " ••• ••" + phone.slice(-3);
}

/** Hide phone numbers and emails typed into chat, so deals stay inside escrow. */
export function scrubContacts(text: string) {
  return text
    .replace(/(\+?\s?2\s?3\s?4|0)[\s-]?[789][\d\s-]{8,12}\d/g, "[number hidden]")
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email hidden]");
}
