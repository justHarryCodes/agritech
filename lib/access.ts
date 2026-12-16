// The marketplace is built but hidden while the public sees only the waitlist.
// Set MARKET_PUBLIC="true" to launch. Until then, /preview?key=PREVIEW_KEY
// gives one browser access (team, pilot farmers and buyers).

export const PREVIEW_COOKIE = "ag_preview";

export function marketIsPublic() {
  return process.env.MARKET_PUBLIC === "true";
}

export function hasPreviewAccess(cookieValue: string | undefined) {
  const key = process.env.PREVIEW_KEY;
  return marketIsPublic() || (!!key && key !== "change-me" && cookieValue === key);
}
