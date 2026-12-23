// Demo mode only: the fictional brand's colours and logos. Its pictures are in public/demo.

const C = {
  forest: "#2F4A3A",
  clay: "#C96F4A",
  sand: "#E9DCC5",
  sky: "#A9C4D6",
  gold: "#D9A441",
  ink: "#1E2422",
  cream: "#F6F0E4",
} as const;
type Hue = keyof typeof C;
export const hex = C;

/** A mark in the middle of an 800 x 600 card. */
const card = (bg: Hue, body: string): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600"><rect width="800" height="600" fill="${C[bg]}"/>${body}</svg>`,
  )}`;
const MARK = (f: string) =>
  `<path d="M0 90V0h22l46 58V0h22v90H68L22 32v58Z" fill="${f}"/><path d="M108 0h70v18h-70Zm0 36h92v18h-92Zm0 36h54v18h-54Z" fill="${f}"/>`;
export const logo = (f: Hue, bg: Hue): string =>
  card(bg, `<g transform="translate(220 218) scale(1.8)">${MARK(C[f])}</g>`);
export const wordmark = (f: Hue, bg: Hue): string =>
  card(
    bg,
    `<text x="400" y="336" text-anchor="middle" font-family="Futura,Outfit,Helvetica,Arial,sans-serif" font-weight="800" font-size="132" letter-spacing="-4" fill="${C[f]}">northwind</text>`,
  );
