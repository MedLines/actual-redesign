import { theme } from '../theme';

const { color, hue } = theme;

/** Tells several things of one hue apart. `0` is the hue itself, the next ones are darker and lighter by turns. */
export type HueShade = 0 | 1 | 2 | 3 | 4 | 5;

const towards = (end: string, share: number) =>
  `color-mix(in oklab, ${end} ${share}%, ${hue.base})`;

const shades: Record<HueShade, string> = {
  0: hue.base,
  1: towards(color.ink, 42),
  2: towards(color.card, 46),
  3: towards(color.ink, 68),
  4: towards(color.card, 28),
  5: towards(color.ink, 22),
};

export const shadeColor = (shade: HueShade = 0): string => shades[shade];

/** The same shade, paler: what is still to come, or what lies under a line. */
export const paleShade = (shade: HueShade, share: number): string =>
  `color-mix(in oklab, ${shades[shade]} ${share}%, ${color.card})`;
