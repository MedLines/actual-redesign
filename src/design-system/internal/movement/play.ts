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

/** Moves something from how it was to how it is. Nothing waits for it, and it never plays for people who want less movement. */
export function play(
  element: Element,
  from: Keyframe,
  to: Keyframe = { transform: 'none', opacity: 1 },
  { time = 'move', curve = 'out', ...options }: PlayOptions = {},
): Animation | undefined {
  if (document.hidden || prefersLessMotion()) return undefined;
  return element.animate?.([from, to], {
    duration: toMilliseconds(tokenOf(nameOf(theme.duration[time]))),
    easing: tokenOf(nameOf(theme.ease[curve])) || 'ease-out',
    fill: 'backwards',
    ...options,
  });
}
