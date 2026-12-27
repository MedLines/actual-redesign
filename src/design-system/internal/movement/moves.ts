import { leave } from './leave';
import {
  headerEnd,
  isInSight,
  type Kind,
  type Picture,
  type Seen,
} from './picture';
import { play } from './play';

/** More than this and it is another list, which simply appears. */
const MOST_CHANGES = 14;
/** Rows that make room move by one or two distances. A new order moves each by another. */
const MOST_DISTANCES = 4;
/** From one month to three, an amount further away than this is not followed by the eye. */
const FURTHEST = 460;

const shift = (x: number, y = 0) => ({
  transform: `translate(${x}px, ${y}px)`,
});
const ofKind = ({ seen }: Picture, kind: Kind) =>
  [...seen.values()].filter(each => each.kind === kind);

/** The highlight slides to the new choice. Returns the way it went, `1` for on and `-1` for back. */
export function moveMarks(before: Picture, now: Picture): number {
  let direction = 0;
  for (const [list, box] of now.marks) {
    const old = before.marks.get(list);
    const mark = list.querySelector('[data-mark]');
    if (!old || !mark) continue;
    const x = old.left + old.width / 2 - box.left - box.width / 2;
    const y = old.top - box.top;
    if (Math.abs(x) + Math.abs(y) < 2) continue;
    direction = x + y < 0 ? 1 : -1;
    play(mark, shift(x, y), undefined, {
      curve: 'move',
      pseudoElement: '::before',
    });
  }
  return direction;
}

/** The cards of a new page come in from the side it lies on. On a phone the whole page does, like in any app. */
export function movePage(
  before: Picture,
  now: Picture,
  isPhone: boolean,
): void {
  if (!before.page || !now.page) return;
  const deeper = now.page.depth - before.page.depth;
  const onwards = now.page.order >= before.page.order ? 1 : -1;
  // The pages of one area lie beside each other, like the tabs that open them. The areas lie under each other in the sidebar.
  const isBeside =
    Math.floor(now.page.order) === Math.floor(before.page.order) || isPhone;
  const from = isBeside ? shift(onwards * 24) : shift(0, onwards * 12);
  if (isPhone && deeper !== 0) {
    for (const part of document.querySelectorAll('main > *')) {
      play(
        part,
        { ...shift(Math.sign(deeper) * 28), opacity: 0.5 },
        undefined,
        {
          curve: 'sheet',
        },
      );
    }
    return;
  }
  for (const part of document.querySelectorAll('main > :not(header)')) {
    play(part, { ...from, opacity: 0.4 });
  }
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
    leave(old.element, old.parent, old.box, {
      by: way * -16,
      below: old.element.closest('[role=dialog]') ? 0 : headerEnd(),
    });
    play(fresh.element, { ...shift(way * 16), opacity: 0 });
    hasMoved = true;
  }
  return hasMoved;
}

/** The column beside the cards goes out to the right, and comes back from there. */
export function moveSide(before: Picture, now: Picture): boolean {
  let hasMoved = false;
  for (const { element } of ofKind(now, 'side')) {
    if (before.seen.has(element)) continue;
    play(element, { ...shift(24), opacity: 0 });
    hasMoved = true;
  }
  for (const { element, parent, box } of ofKind(before, 'side')) {
    if (element.isConnected) continue;
    leave(element, parent, box, { by: 24, below: headerEnd() });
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
    play(element, { ...shift((direction || 1) * 12), opacity: 0.2 });
  }
  for (const { element, box, parent } of cells) {
    const old = before.seen.get(element)?.box;
    if (!old || !parent) continue;
    const isAtEnd = element.dataset.side === 'end';
    const x = isAtEnd ? old.right - box.right : old.left - box.left;
    const y = old.top + old.height / 2 - box.top - box.height / 2;
    if (Math.abs(x) + Math.abs(y) < 1 || Math.abs(x) > FURTHEST) continue;
    play(element, shift(x, y), { transform: 'none' }, { curve: 'move' });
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
        play(element, shift(0, own), { transform: 'none' }, { curve: 'move' }),
      );
    }
    for (const { element, box } of fresh) {
      if (isInSight(box) && !isInside(element, fresh))
        moves.push(() => play(element, { opacity: 0 }, { opacity: 1 }));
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
