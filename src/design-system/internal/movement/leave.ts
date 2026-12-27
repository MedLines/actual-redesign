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

/**
 * Empty copies of everything around it, up to `end`, so it keeps its colours and
 * sizes. They are as wide as the real ones, which some styles depend on.
 */
function copyParents(parent: Element | null, end: Element) {
  const holder = document.createElement('div');
  // The copies draw nothing and take no room.
  Object.assign(holder.style, { position: 'absolute', visibility: 'hidden' });
  const copies: HTMLElement[] = [];
  for (
    let outer = parent;
    outer && outer !== end;
    outer = outer.parentElement
  ) {
    const copy = outer.cloneNode(false) as HTMLElement;
    copy.removeAttribute('id');
    // It is no part of the page, so nothing compares it.
    copy.removeAttribute('data-moves');
    copy.removeAttribute('data-marks');
    copy.style.width = `${outer.getBoundingClientRect().width}px`;
    copies.push(copy);
  }
  const inner = copies.reduceRight<HTMLElement>((around, copy) => {
    around.append(copy);
    return copy;
  }, holder);
  return { holder, inner };
}

/**
 * Puts what was taken off the page into `layer`, where it stood in the window.
 * With the same `copies`, what stood side by side does so again.
 */
export function inPlace(
  element: HTMLElement,
  parent: Element | null,
  box: DOMRect,
  layer: Element,
  end: Element = document.body,
  copies = new Map<Element | null, HTMLElement>(),
): void {
  Object.assign(element.style, {
    position: 'fixed',
    margin: '0',
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
  });
  if (end !== document.body) element.style.position = 'absolute';
  // A row that takes its columns from a table no longer has one around it.
  if (parent && element.style.gridTemplateColumns === 'subgrid') {
    const { gridTemplateColumns, columnGap } = getComputedStyle(parent);
    Object.assign(element.style, { gridTemplateColumns, columnGap });
  }
  for (const each of [element, ...element.querySelectorAll('[data-moves]')])
    each.removeAttribute('data-moves');
  element.style.visibility = 'visible';
  const known = copies.get(parent);
  if (known) known.append(element);
  else {
    const { holder, inner } = copyParents(parent, end);
    inner.append(element);
    layer.append(holder);
    copies.set(parent, inner);
  }
  // Something around it may be the box that its place counts from.
  const placed = element.getBoundingClientRect();
  element.style.left = `${2 * box.left - placed.left}px`;
  element.style.top = `${2 * box.top - placed.top}px`;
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
  document.body.append(layer);
  inPlace(element, parent, box, layer);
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
