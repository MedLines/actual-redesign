import { theme } from '../../theme';

import { inPlace } from './leave';
import type { Picture } from './picture';
import { play, prefersLessMotion } from './play';

/** How far the page underneath goes along with the one on top. */
const ALONG = 30;
const MOVE = { time: 'sheet', curve: 'sheet', fill: 'both' } as const;

/** Ends the last one, so the next page starts from one that stands still. */
let finish: (() => void) | undefined;

/**
 * Whether two pages of a phone lie on top of each other, `1` for a step in and
 * `-1` for a step back, or `0` for two tabs, which only take each other's place.
 */
export function stepOnPhone(before: Picture, now: Picture): 1 | 0 | -1 | null {
  if (!before.page || !now.page) return null;
  const steps = Math.sign(now.page.depth - before.page.depth) as 1 | 0 | -1;
  return steps === 0 && now.page.depth > 0 ? null : steps;
}

/** The title stays at the top of the window while its page is scrolled, and has got smaller. */
function keepHeader(main: HTMLElement, top: number, title: string): void {
  const header = main.querySelector<HTMLElement>(':scope > header');
  if (!header) return;
  const { margin } = getComputedStyle(header);
  // It sticks to the window until then, which would hide how far it has to go.
  Object.assign(header.style, { position: 'relative', top: '0', margin });
  const way = top - header.getBoundingClientRect().top;
  header.style.top = `${way}px`;
  const named = header.querySelector<HTMLElement>('[data-title]');
  if (named)
    Object.assign(named.style, { animation: 'none', transform: title });
}

/**
 * Lays the old page of a phone over the new one until that is ready. Returns how
 * to let it go: a page further in comes over it from the right, and one that is
 * left goes out to the right again.
 */
export function holdWholePage(before: Picture, step: 1 | 0 | -1): () => void {
  finish?.();
  const { whole } = before;
  const main = document.querySelector<HTMLElement>('[data-moves="page"] main');
  if (!whole || whole.element.isConnected || !main) return () => undefined;
  const { element, parent, box, headerTop, title } = whole;

  const layer = document.createElement('div');
  layer.inert = true;
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.style, {
    position: 'fixed',
    zIndex: '6',
    inset: '0',
    overflow: 'clip',
    background: theme.color.page,
    pointerEvents: 'none',
  });
  document.body.append(layer);
  // It may have been on its way in itself.
  for (const movement of element.getAnimations()) movement.cancel();
  inPlace(
    element,
    parent,
    new DOMRect(0, box.top, box.width, box.height),
    layer,
  );
  keepHeader(element, headerTop, title);

  const movements: (Animation | undefined)[] = [];
  const end = () => {
    if (finish === end) finish = undefined;
    layer.remove();
    for (const movement of movements) movement?.cancel();
    for (const name of [
      'position',
      'z-index',
      'min-height',
      'background',
      'box-shadow',
    ])
      main.style.removeProperty(name);
  };
  finish = end;

  return () => {
    if (finish !== end) return;
    if (step === 0 || prefersLessMotion()) {
      end();
      return;
    }
    const top = step === 1 ? main : layer;
    const under = step === 1 ? layer : main;
    top.style.boxShadow = theme.shadow.near;
    if (step === 1)
      Object.assign(main.style, {
        position: 'relative',
        zIndex: '7',
        minHeight: '100dvh',
        background: theme.color.page,
      });
    const away = { transform: 'translateX(100%)' };
    const along = { transform: `translateX(-${ALONG}%)` };
    const there = { transform: 'none' };
    movements.push(
      play(top, step === 1 ? away : there, step === 1 ? there : away, MOVE),
      play(under, step === 1 ? there : along, step === 1 ? along : there, MOVE),
    );
    const [first] = movements;
    if (first) first.onfinish = end;
    else end();
  };
}
