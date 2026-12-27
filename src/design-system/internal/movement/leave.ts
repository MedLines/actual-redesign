import { play } from './play';

type LeaveOptions = {
  /** Where it goes while it fades, `translateX(16px)`. */
  to?: string;
  /** Where the header of the page ends, so nothing shows over it. */
  below?: number;
  /** The box of the pop-up it was in, so it shows over that and not outside it. */
  within?: DOMRect;
  /** For what lies over everything. */
  isOnTop?: boolean;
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

/**
 * Lays what was taken off the page over the page, where it stood. It is the old
 * piece itself. Returns how to let it go: it fades on its way to `to`.
 */
export function layOver(
  element: HTMLElement,
  parent: Element | null,
  box: DOMRect,
  { to = 'none', below = 0, within, isOnTop = false }: LeaveOptions = {},
): () => void {
  if (box.width === 0 || box.bottom < below || box.top > window.innerHeight)
    return () => undefined;
  const layer = document.createElement('div');
  layer.inert = true;
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.style, {
    position: 'fixed',
    inset: '0',
    zIndex: isOnTop ? '200' : within ? '110' : '4',
    clipPath: within
      ? `inset(${within.top}px ${window.innerWidth - within.right}px ${window.innerHeight - within.bottom}px ${within.left}px)`
      : `inset(${Math.max(0, below)}px 0 0 0)`,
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
  return () => {
    const movement = play(
      element,
      { transform: 'none', opacity: 1 },
      { transform: to, opacity: 0 },
      { time: 'fast', fill: 'both' },
    );
    if (movement) movement.onfinish = () => layer.remove();
    else layer.remove();
  };
}

/** What was taken off the page fades where it stood. */
export function leave(...args: Parameters<typeof layOver>): void {
  layOver(...args)();
}

/** A `ref` for something small that comes and goes by itself: it sinks away when it is taken off the page. */
export function sinkAway(element: HTMLElement | null) {
  if (!element) return;
  return () => {
    const parent = element.parentElement;
    const box = element.getBoundingClientRect();
    queueMicrotask(() => {
      if (element.isConnected) return;
      // It came in with one, which would start again.
      element.style.animation = 'none';
      leave(element, parent, box, { to: 'translateY(8px)', isOnTop: true });
    });
  };
}
