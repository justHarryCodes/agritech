/** How many screen-heights of scrolling the landing intro plays over. */
export const INTRO_SCREENS = 8;

/**
 * Extra screen-heights after the curtain opens during which the hero stays
 * on its own, so its slides and arrows can be used before About slides in.
 */
export const HERO_PAUSE_SCREENS = 1;

const SHARE = INTRO_SCREENS / (INTRO_SCREENS + HERO_PAUSE_SCREENS);

/** Scroll position where the intro has fully opened onto the landing page. */
export function introEndY() {
  const spacer = document.querySelector<HTMLElement>("[data-intro-spacer]");
  if (!spacer || spacer.offsetHeight === 0) return 0;
  return Math.round(spacer.offsetHeight * SHARE);
}

export function introDone() {
  return document.documentElement.dataset.introDone === "1" || introEndY() === 0;
}
