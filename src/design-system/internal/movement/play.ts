import { theme } from '../../theme';

type Time = keyof typeof theme.duration;
type Curve = keyof typeof theme.ease;

export type PlayOptions = KeyframeAnimationOptions & {
  time?: Time;
  curve?: Curve;
};

let lessMotion: MediaQueryList | undefined;

/** Whether the person asked their computer for less movement. */
export function prefersLessMotion(): boolean {
  lessMotion ??= window.matchMedia?.('(prefers-reduced-motion: reduce)');
  return lessMotion?.matches ?? false;
}

const read = new Map<string, string>();
/** Read once: to ask again for every bar makes the browser work out the whole page each time. */
function tokenOf(name: string): string {
  let value = read.get(name);
  if (value === undefined) {
    value = getComputedStyle(document.documentElement)
      .getPropertyValue(name)
      .trim();
    read.set(name, value);
  }
  return value;
}

const nameOf = (token: string) => token.slice('var('.length, -')'.length);

/** A size from the theme, `4px` as 4. */
export const readPixels = (token: string): number =>
  parseFloat(tokenOf(nameOf(token))) || 0;

/** Reads every time and curve while nothing else goes on, so the first movement does not have to. */
export function readTokens(): void {
  for (const token of [
    ...Object.values(theme.duration),
    ...Object.values(theme.ease),
  ])
    tokenOf(nameOf(token));
}

/** `240ms` as 240. A finished build writes it as `.24s`. */
export function toMilliseconds(time: string): number {
  const number = parseFloat(time) || 0;
  return /[\d.]s$/.test(time) ? number * 1000 : number;
}

const underWay = new Set<Animation>();

/** Ends what still moves on the page, so that everything can be measured where it belongs. */
export function settle(): void {
  for (const movement of underWay) movement.cancel();
  underWay.clear();
}

/** A movement of something that has a place on the page, which the next press may turn around. */
export function travel(
  ...args: Parameters<typeof play>
): Animation | undefined {
  const movement = play(...args);
  if (movement) {
    underWay.add(movement);
    movement.addEventListener('finish', () => underWay.delete(movement));
  }
  return movement;
}

/**
 * Something that comes in is readable at once and lands softly: the fade is
 * short, and the way it still has to go ends slowly.
 */
export function enter(
  element: Element,
  from: string,
  { time = 'move', delay = 0 }: Pick<PlayOptions, 'time' | 'delay'> = {},
): Animation | undefined {
  travel(element, { opacity: 0 }, { opacity: 1 }, { time: 'fast', delay });
  return travel(
    element,
    { transform: from },
    { transform: 'none' },
    { time, delay, curve: 'move' },
  );
}

/** Moves something from how it was to how it is. Nothing waits for it. For people who want less movement it only fades. */
export function play(
  element: Element,
  from: Keyframe,
  to: Keyframe = { transform: 'none', opacity: 1 },
  { time = 'move', curve = 'out', ...options }: PlayOptions = {},
): Animation | undefined {
  if (document.hidden) return undefined;
  if (prefersLessMotion()) {
    if (from.opacity === undefined || to.opacity === undefined)
      return undefined;
    from = { opacity: from.opacity };
    to = { opacity: to.opacity };
    time = 'fast';
    options.delay = 0;
  }
  return element.animate?.([from, to], {
    duration: toMilliseconds(tokenOf(nameOf(theme.duration[time]))),
    easing: tokenOf(nameOf(theme.ease[curve])) || 'ease-out',
    fill: 'backwards',
    ...options,
  });
}
