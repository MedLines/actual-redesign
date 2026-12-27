import { inPlace } from './leave';
import type { Seen } from './picture';
import { play, travel } from './play';

/** The shadow of a card is outside its box. */
const AROUND = 8;
/** The frame starts below the round corners at the top, which stay as they are. */
const TOP = 20;

/** The colour something stands on. */
function groundOf(element: Element | null): string {
  for (let each = element; each; each = each.parentElement) {
    const { backgroundColor } = getComputedStyle(each);
    if (!/^transparent$|, 0\)$/.test(backgroundColor)) return backgroundColor;
  }
  return 'transparent';
}

/** Rows have no colour of their own. While others come or go behind them they need one, or two texts show at once. */
export function cover(rows: readonly HTMLElement[]): void {
  const grounds = new Map<Element | null, string>();
  // Reads everything first, so the browser works out the page once.
  const colors = rows.map(row => {
    const own = groundOf(row);
    const { parentElement: parent } = row;
    const ground = grounds.get(parent) ?? groundOf(parent);
    grounds.set(parent, ground);
    return /^rgba/.test(own) ? ground : own;
  });
  rows.forEach((row, index) => {
    const backgroundColor = colors[index];
    travel(row, { backgroundColor }, { backgroundColor }, { curve: 'move' });
  });
}

/**
 * A card that gets shorter pulls its lower edge in along with the cards below
 * it. What left it stays behind the other rows, until they have moved over it.
 */
export function closeUp(
  card: HTMLElement,
  gone: readonly Seen[],
  before: DOMRect,
  now: DOMRect,
): void {
  const { backgroundColor, borderRadius, boxShadow, position } =
    getComputedStyle(card);
  const way = Math.max(0, before.height - now.height);
  const frame = document.createElement('div');
  const sheet = document.createElement('div');
  const held = document.createElement('div');
  frame.inert = true;
  frame.setAttribute('aria-hidden', 'true');
  Object.assign(frame.style, {
    position: 'absolute',
    zIndex: '-1',
    inset: `${TOP}px ${-AROUND}px auto`,
    height: `${before.height + AROUND - TOP}px`,
    overflow: 'hidden',
    pointerEvents: 'none',
  });
  Object.assign(sheet.style, {
    position: 'absolute',
    inset: `${-TOP}px ${AROUND}px auto`,
    height: `${before.height}px`,
    overflow: 'hidden',
    borderRadius,
    boxShadow,
    backgroundColor,
  });
  Object.assign(held.style, { position: 'absolute', inset: '0' });
  sheet.append(held);
  frame.append(sheet);
  // What lies behind the rows is still in front of the card.
  card.style.isolation = 'isolate';
  if (position === 'static') card.style.position = 'relative';
  card.append(frame);
  const copies = new Map<Element | null, HTMLElement>();
  for (const { element, kind, parent, box } of gone) {
    inPlace(element, parent, box, held, card, copies);
    // Its row says the same just above, so the words go first.
    if (kind === 'form')
      play(
        element,
        { opacity: 1 },
        { opacity: 0 },
        { time: 'fast', fill: 'both' },
      );
  }

  const options = { curve: 'move' } as const;
  const movement = play(
    sheet,
    { transform: 'none' },
    { transform: `translateY(${-way}px)` },
    options,
  );
  // They stay where they are, and only the edge moves over them.
  play(
    held,
    { transform: 'none' },
    { transform: `translateY(${way}px)` },
    options,
  );
  const end = () => {
    frame.remove();
    card.style.removeProperty('isolation');
    card.style.removeProperty('position');
  };
  if (movement) movement.onfinish = end;
  else end();
}
