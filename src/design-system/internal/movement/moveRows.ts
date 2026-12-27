import { theme } from '../../theme';

import { closeUp, cover } from './closeUp';
import { leave } from './leave';
import { ofKind, shift } from './moves';
import { headerEnd, isInSight, type Picture, type Seen } from './picture';
import { prefersLessMotion, readPixels, travel } from './play';

/** More than this and it is another list, which simply appears. */
const MOST_CHANGES = 14;
/** Rows that make room move by one or two distances. A new order moves each by another. */
const MOST_DISTANCES = 4;

/** What stayed, came and went of one kind. */
function changesOf(kind: 'block' | 'row', before: Picture, now: Picture) {
  const shown = ofKind(now, kind);
  return {
    kept: shown.filter(({ element }) => before.seen.has(element)),
    fresh: shown.filter(({ element }) => !before.seen.has(element)),
    gone: ofKind(before, kind).filter(({ element }) => !element.isConnected),
  };
}

/** Other rows in the place of all that a card had are another list, which simply appears. */
function withoutNewLists({ kept, fresh, gone }: ReturnType<typeof changesOf>) {
  const cardsOf = (rows: readonly Seen[]) => new Set(rows.map(r => r.card));
  const [stays, comes, goes] = [kept, fresh, gone].map(cardsOf) as [
    Set<Element | null>,
    Set<Element | null>,
    Set<Element | null>,
  ];
  const isNew = ({ card }: Seen) =>
    comes.has(card) && goes.has(card) && !stays.has(card);
  return {
    kept,
    fresh: fresh.filter(row => !isNew(row)),
    gone: gone.filter(row => !isNew(row)),
  };
}

/** Rows and cards that make room walk to their new place, over what comes in behind them and what is gone. */
export function moveRows(before: Picture, now: Picture): boolean {
  const lift = new Map<Element, number>();
  const moves: (() => void)[] = [];
  const opened = ofKind(now, 'form').filter(
    ({ element }) => !before.seen.has(element),
  );
  const closed = ofKind(before, 'form').filter(
    ({ element }) => !element.isConnected,
  );
  const blocks = changesOf('block', before, now);
  const rows = withoutNewLists(changesOf('row', before, now));
  for (const { kept, fresh, gone } of [blocks, rows]) {
    if (fresh.length > MOST_CHANGES || gone.length > MOST_CHANGES) return false;
    const walks = kept.flatMap(({ element, box, card }) => {
      const was = before.seen.get(element)?.box;
      const y = (was?.top ?? box.top) - box.top;
      if (kept === blocks.kept) lift.set(element, y);
      const own = y - (card ? (lift.get(card) ?? 0) : 0);
      const isShown = isInSight(box) || (was && isInSight(was));
      return Math.abs(own) > 1 && isShown ? [{ element, own }] : [];
    });
    if (new Set(walks.map(({ own }) => Math.round(own))).size > MOST_DISTANCES)
      return false;
    for (const { element, own } of walks) moves.push(() => walk(element, own));
  }

  // The form says the same as its row, so it stands in the place of that, and the row in the place of the form.
  const edge = readPixels(theme.space[4]);
  const [form] = opened;
  const [oldForm] = closed;
  const oldRow = form && rows.gone.find(({ card }) => card === form.card);
  const newRow =
    oldForm && rows.fresh.find(({ card }) => card === oldForm.card);
  const gone = rows.gone.filter(row => row !== oldRow);
  const fresh = [...blocks.fresh, ...rows.fresh].filter(row => row !== newRow);
  if (form && oldRow) follow(form, oldRow.box.top + edge);
  if (newRow && oldForm) follow(newRow, oldForm.box.top - edge);
  function follow({ element, box, card }: Seen, from: number) {
    const own = from - box.top - (card ? (lift.get(card) ?? 0) : 0);
    if (Math.abs(own) > 1) moves.push(() => walk(element, own));
  }

  for (const { element, box } of fresh) {
    if (isInSight(box) && !isInside(element, fresh))
      moves.push(() => travel(element, { opacity: 0 }, { opacity: 1 }));
  }

  const left = [...gone, ...closed].filter(
    row => !isInside(row.element, [...gone, ...blocks.gone]),
  );
  const changed = new Set(
    [...left, ...opened, ...rows.fresh].map(({ card }) => card),
  );
  const covering = [...rows.kept, ...rows.fresh].filter(
    ({ element, card, box }) =>
      changed.has(card) &&
      [box, before.seen.get(element)?.box].some(
        each => each && isInSight(each),
      ),
  );
  if (covering.length > 0 && !prefersLessMotion())
    moves.push(() => cover(covering.map(({ element }) => element)));

  const below = left.length + blocks.gone.length > 0 ? headerEnd() : 0;
  for (const card of new Set(left.map(row => row.card))) {
    const inCard = left.filter(row => row.card === card);
    const [was, is] = [before, now].map(
      ({ seen }) => card && seen.get(card)?.box,
    );
    if (card && was && is && !prefersLessMotion()) {
      moves.push(() => closeUp(card, inCard, was, is));
      continue;
    }
    for (const { element, parent, box } of inCard.filter(
      row => row.kind !== 'form',
    ))
      moves.push(() => leave(element, parent, box, { below }));
  }
  for (const { element, parent, box } of blocks.gone) {
    if (!isInside(element, blocks.gone))
      moves.push(() => leave(element, parent, box, { below }));
  }
  for (const move of moves) move();
  return moves.length > 0;
}

/** Goes to its place from `way` below it. */
function walk(element: Element, way: number): void {
  travel(
    element,
    { transform: shift(0, way) },
    { transform: 'none' },
    { curve: 'move' },
  );
}

/** Whether something around it comes in or goes already. */
function isInside(element: Element, others: readonly Seen[]): boolean {
  return others.some(
    other => other.element !== element && other.element.contains(element),
  );
}
