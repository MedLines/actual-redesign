import { play } from './play';

type LeaveOptions = {
  /** How far it goes to the side while it fades. */
  by?: number;
  /** Where the header of the page ends, so nothing shows over it. */
  below?: number;
};

/** An empty copy of everything around it, so it keeps its colours and sizes. */
function insideItsParents(element: Element, parent: Element | null): Element {
  let inner = element;
  for (let outer = parent; outer; outer = outer.parentElement) {
    if (outer === document.body) break;
    const copy = outer.cloneNode(false) as Element;
    copy.removeAttribute('id');
    // It is no part of the page, so nothing compares it.
    copy.removeAttribute('data-moves');
    copy.removeAttribute('data-marks');
    copy.append(inner);
    inner = copy;
  }
  return inner;
}

/** What was taken off the page fades where it stood. It is the old piece itself, laid over the page. */
export function leave(
  element: HTMLElement,
  parent: Element | null,
  box: DOMRect,
  { by = 0, below = 0 }: LeaveOptions = {},
): void {
  if (box.width === 0 || box.bottom < below || box.top > window.innerHeight)
    return;
  const layer = document.createElement('div');
  layer.inert = true;
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '4',
    clipPath: `inset(${Math.max(0, below)}px 0 0 0)`,
    pointerEvents: 'none',
  });
  Object.assign(element.style, {
    position: 'fixed',
    margin: '0',
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
  });
  for (const each of [element, ...element.querySelectorAll('[data-moves]')])
    each.removeAttribute('data-moves');
  // The copies around it draw nothing and take no room.
  const holder = document.createElement('div');
  Object.assign(holder.style, { position: 'absolute', visibility: 'hidden' });
  element.style.visibility = 'visible';
  holder.append(insideItsParents(element, parent));
  layer.append(holder);
  document.body.append(layer);
  // Something around it may be the box that a fixed place counts from.
  const placed = element.getBoundingClientRect();
  element.style.left = `${2 * box.left - placed.left}px`;
  element.style.top = `${2 * box.top - placed.top}px`;
  const movement = play(
    element,
    { transform: 'none', opacity: 1 },
    { transform: `translateX(${by}px)`, opacity: 0 },
    { time: 'fast', fill: 'both' },
  );
  if (movement) movement.onfinish = () => layer.remove();
  else layer.remove();
}
