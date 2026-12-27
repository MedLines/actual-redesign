import type { Tag } from '@/data';
import type { Hue } from '@/design-system';

/** What Actual saves for each of our colours. */
const colorByHue = {
  leaf: '#22c55e',
  sky: '#38bdf8',
  amber: '#f59e0b',
  plum: '#8b5cf6',
  sea: '#14b8a6',
  pink: '#ec4899',
  red: '#ef4444',
  gray: '#9ca3af',
} as const satisfies Record<Hue, string>;

const hexColor = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i;

/** Below this difference between its channels a colour reads as gray. */
const GRAY_LIMIT = 0.12;

/** Where the colour stands on the colour wheel, or `null` for a gray. */
function angleOf(color: string): number | null {
  const channels = hexColor
    .exec(color)
    ?.slice(1)
    .map(channel => Number.parseInt(channel, 16) / 255);
  if (!channels) return null;
  const [red = 0, green = 0, blue = 0] = channels;
  const highest = Math.max(red, green, blue);
  const range = highest - Math.min(red, green, blue);
  if (range < GRAY_LIMIT) return null;
  if (highest === red) return (((green - blue) / range) * 60 + 360) % 360;
  if (highest === green) return ((blue - red) / range) * 60 + 120;
  return ((red - green) / range) * 60 + 240;
}

const namedHues = [
  'leaf',
  'sky',
  'amber',
  'plum',
  'sea',
  'pink',
] as const satisfies readonly Hue[];

const colorfulHues = [...namedHues, 'red'] as const;

function nearestHue(color: string): Hue {
  const angle = angleOf(color);
  if (angle === null) return 'gray';
  const distanceTo = (hue: Hue) => {
    const difference = Math.abs(angle - (angleOf(colorByHue[hue]) ?? 0));
    return Math.min(difference, 360 - difference);
  };
  return colorfulHues.reduce<Hue>(
    (nearest, hue) => (distanceTo(hue) < distanceTo(nearest) ? hue : nearest),
    'leaf',
  );
}

/** A tag nobody gave a colour always gets the same one, picked by its name. */
function hueFromName(name: string): Hue {
  const sum = [...name].reduce(
    (total, letter) => total + letter.charCodeAt(0),
    0,
  );
  return namedHues[sum % namedHues.length] ?? 'gray';
}

/** The colour of a tag among ours. Actual allows any colour. */
export function tagHue({ tag, color }: Pick<Tag, 'tag' | 'color'>): Hue {
  return color ? nearestHue(color) : hueFromName(tag);
}

/** The colour to save for a tag. */
export function colorOfHue(hue: Hue): string {
  return colorByHue[hue];
}
