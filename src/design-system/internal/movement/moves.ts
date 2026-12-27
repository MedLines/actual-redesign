import { layOver, leave } from './leave';
import {
  headerEnd,
  isInSight,
  pageLists,
  type Kind,
  type Picture,
  type Seen,
} from './picture';
import { enter, play, travel } from './play';
import { withoutScrollbar } from './withoutScrollbar';

/** More than this and it is another list, which simply appears. */
const MOST_CHANGES = 14;
/** Rows that make room move by one or two distances. A new order moves each by another. */
const MOST_DISTANCES = 4;
/** From one month to three, an amount further away than this is not followed by the eye. */
const FURTHEST = 460;

const shift = (x: number, y = 0) => `translate(${x}px, ${y}px)`;
const ofKind = ({ seen }: Picture, kind: Kind) =>
  [...seen.values()].filter(each => each.kind === kind);

/**
 * The highlight slides to the new choice, from where it is seen now.
 * `direction` is the way it went, `1` for on and `-1` for back. In a list of
 * pages it says that a page is on its way, and waits for it: `start` lets it go.
 */
export function moveMarks(
  before: Picture['marks'],
  now: Picture['marks'],
): { direction: number; start: (() => void)[]; hasPageComing: boolean } {
  const start: (() => void)[] = [];
  let direction = 0;
  let hasPageComing = false;
  for (const [list, { element, box }] of now) {
    const old = before.get(list);
    const mark = list.querySelector('[data-mark]');
    // The same choice at another place took its highlight with it.
    if (!old || !mark || old.element === element) continue;
    const { shown } = old;
    const x = shown.left + shown.width / 2 - box.left - box.width / 2;
    const y = shown.top - box.top;
    direction = x + y < 0 ? 1 : -1;
    const isPages = list.matches(pageLists);
    hasPageComing ||= isPages;
    if (Math.abs(x) + Math.abs(y) < 2) continue;
    const movement = play(mark, { transform: shift(x, y) }, undefined, {
      curve: 'move',
      pseudoElement: '::before',
    });
    if (movement && isPages) {
      movement.pause();
      start.push(() => movement.play());
    }
  }
  return { direction, start, hasPageComing };
}

/** How far something nudges to the side it goes to. The eye follows a short way better than a whole one. */
const PAGE_WAY = 20;
const PLACE_WAY = 16;

/** Which way a new page lies: down or up the sidebar, or beside the old one, like the tabs and the pages behind them. */
function wayOfPage(before: Picture, now: Picture, isPhone: boolean) {
  const down = (now.start?.top ?? 0) - (before.start?.top ?? 0);
  if (!isPhone && before.start && now.start && Math.abs(down) > 2) {
    return { x: 0, y: Math.sign(down) * PAGE_WAY };
  }
  const deeper = (now.page?.depth ?? 0) - (before.page?.depth ?? 0);
  const onwards = (now.page?.order ?? 0) - (before.page?.order ?? 0);
  return { x: (Math.sign(deeper || onwards) || 1) * PAGE_WAY, y: 0 };
}

/** The old page stays until the new one is ready. Returns how to let it go, the way the new one comes. */
export function holdPage(
  before: Picture,
  now: Picture,
  isPhone: boolean,
): (() => void)[] {
  const { x, y } = wayOfPage(before, now, isPhone);
  const options = { to: shift(-x, -y), below: isPhone ? 0 : headerEnd() };
  // Nobody sees the end of a long list go, so it is not drawn once more.
  for (const { element, box } of before.seen.values()) {
    if (box.top > window.innerHeight && !element.isConnected) element.remove();
  }
  return before.content
    .filter(({ element }) => !element.isConnected)
    .map(({ element, parent, box }) => layOver(element, parent, box, options));
}

export function enterPage(before: Picture, now: Picture, isPhone: boolean) {
  const { x, y } = wayOfPage(before, now, isPhone);
  for (const { element } of now.content) enter(element, shift(x, y), 'grow');
}

/** The room of a pop-up before and after it changed size, since both contents show for a moment. */
function boxOfBoth(dialog: Element, before: Picture): DOMRect {
  const box = dialog.closest('[data-moves="dialog"]') ?? dialog;
  const now = box.getBoundingClientRect();
  const old = before.seen.get(box)?.box ?? now;
  const left = Math.min(now.left, old.left);
  const top = Math.min(now.top, old.top);
  return new DOMRect(
    left,
    top,
    Math.max(now.right, old.right) - left,
    Math.max(now.bottom, old.bottom) - top,
  );
}

/** What a switch changes comes in from the side of the choice, and what it replaces fades where it stood. */
export function movePlaces(before: Picture, now: Picture): boolean {
  let hasMoved = false;
  for (const fresh of ofKind(now, 'place')) {
    if (before.seen.has(fresh.element)) continue;
    const old = ofKind(before, 'place').find(
      ({ element, parent }) => !element.isConnected && parent === fresh.parent,
    );
    if (!old) continue;
    const orderOf = ({ element }: Seen) => Number(element.dataset.order);
    const way = orderOf(fresh) >= orderOf(old) ? 1 : -1;
    const { axis } = fresh.element.dataset;
    const by = (length: number) => {
      if (axis === 'z') return `scale(${1 - length / 500})`;
      return axis === 'y' ? shift(0, length) : shift(length);
    };
    const dialog = fresh.element.closest<HTMLElement>('[role=dialog]');
    leave(old.element, old.parent, old.box, {
      to: by(way * -PLACE_WAY),
      below: headerEnd(),
      within: dialog ? boxOfBoth(dialog, before) : undefined,
    });
    const comeIn = () => enter(fresh.element, by(way * PLACE_WAY));
    if (dialog) withoutScrollbar(dialog, comeIn);
    else comeIn();
    hasMoved = true;
  }
  return hasMoved;
}

/** The column beside the cards goes out to the right, and comes back from there. */
export function moveSide(before: Picture, now: Picture): boolean {
  let hasMoved = false;
  for (const { element } of ofKind(now, 'side')) {
    if (before.seen.has(element)) continue;
    enter(element, shift(24));
    hasMoved = true;
  }
  for (const { element, parent, box } of ofKind(before, 'side')) {
    if (element.isConnected) continue;
    leave(element, parent, box, { to: shift(24), below: headerEnd() });
    hasMoved = true;
  }
  return hasMoved;
}

/** Another month, or more of them: an amount that stays goes to its new place, and a new one comes in from the side. */
export function moveCells(
  before: Picture,
  now: Picture,
  direction: number,
): boolean {
  const cells = ofKind(now, 'cell').filter(({ box }) => isInSight(box));
  const fresh = cells.filter(
    ({ element, parent }) =>
      !before.seen.has(element) && parent && before.seen.has(parent),
  );
  const isGone = ofKind(before, 'cell').some(
    ({ element, parent }) => !element.isConnected && parent?.isConnected,
  );
  if (fresh.length === 0 && !isGone) return false;

  for (const { element } of fresh) {
    enter(element, shift((direction || 1) * 12));
  }
  for (const { element, box, parent } of cells) {
    const old = before.seen.get(element)?.box;
    if (!old || !parent) continue;
    // A bar would cross the amounts on its way. It comes in once they have passed.
    if (element.dataset.side === 'bar') {
      if (Math.abs(old.left - box.left) > 1) {
        travel(
          element,
          { opacity: 0 },
          { opacity: 1 },
          { time: 'fast', delay: 120 },
        );
      }
      continue;
    }
    const isAtEnd = element.dataset.side === 'end';
    const x = isAtEnd ? old.right - box.right : old.left - box.left;
    const y = old.top + old.height / 2 - box.top - box.height / 2;
    if (Math.abs(x) + Math.abs(y) < 1 || Math.abs(x) > FURTHEST) continue;
    travel(
      element,
      { transform: shift(x, y) },
      { transform: 'none' },
      { curve: 'move' },
    );
  }
  return true;
}

/** Rows and cards that make room walk to their new place, new ones fade in, and those that are gone fade out. */
export function moveRows(before: Picture, now: Picture): boolean {
  const lift = new Map<Element, number>();
  const moves: (() => void)[] = [];
  for (const kind of ['block', 'row'] as const) {
    const old = ofKind(before, kind);
    const shown = ofKind(now, kind);
    const kept = shown.filter(({ element }) => before.seen.has(element));
    const fresh = shown.filter(({ element }) => !before.seen.has(element));
    const gone = old.filter(({ element }) => !element.isConnected);
    if (kept.length === 0) continue;
    if (fresh.length > MOST_CHANGES || gone.length > MOST_CHANGES) return false;

    const walks = kept.flatMap(({ element, box }) => {
      const was = before.seen.get(element)?.box;
      const card = element.parentElement?.closest('[data-moves="block"]');
      const y = (was?.top ?? box.top) - box.top;
      if (kind === 'block') lift.set(element, y);
      const own = y - (card ? (lift.get(card) ?? 0) : 0);
      const isShown = isInSight(box) || (was && isInSight(was));
      return Math.abs(own) > 1 && isShown ? [{ element, own }] : [];
    });
    if (new Set(walks.map(({ own }) => Math.round(own))).size > MOST_DISTANCES)
      return false;
    for (const { element, own } of walks) {
      moves.push(() =>
        travel(
          element,
          { transform: shift(0, own) },
          { transform: 'none' },
          { curve: 'move' },
        ),
      );
    }
    for (const { element, box } of fresh) {
      if (isInSight(box) && !isInside(element, fresh))
        moves.push(() => travel(element, { opacity: 0 }, { opacity: 1 }));
    }
    const below = gone.length > 0 ? headerEnd() : 0;
    for (const { element, parent, box } of gone) {
      if (!isInside(element, gone))
        moves.push(() => leave(element, parent, box, { below }));
    }
  }
  for (const move of moves) move();
  return moves.length > 0;
}

/** Whether something around it comes in already. */
function isInside(element: Element, others: readonly Seen[]): boolean {
  return others.some(
    other => other.element !== element && other.element.contains(element),
  );
}
