import type { Hue, LineSeries } from '@/design-system';

/** How many shades one hue has. */
const SHADES = 6;

/** Gives the second, third… part of a hue another shade, so a chart and its legend tell them apart. */
export function withShades<Part extends { hue: Hue }>(
  parts: readonly Part[],
): (Part & { shade: LineSeries['shade'] })[] {
  const seen = new Map<Hue, number>();
  return parts.map(part => {
    const count = seen.get(part.hue) ?? 0;
    seen.set(part.hue, count + 1);
    return { ...part, shade: (count % SHADES) as LineSeries['shade'] };
  });
}
