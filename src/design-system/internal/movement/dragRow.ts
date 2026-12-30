import { theme } from '../../theme';

import { followFinger } from './followFinger';
import { play } from './play';

const STEP_ASIDE = `transform ${theme.duration.move} ${theme.ease.move}`;
/** A list that has no new order by then keeps the one it had. */
const NO_ANSWER_AFTER = 600;

/**
 * Lets a finger take a row of a list by its handle. The others step aside, and
 * let go the row lands where they made room. Returns how to stop, and `land` for
 * when the list has its new order.
 */
export function dragRow(
  list: HTMLElement,
  move: (from: number, to: number) => void,
): { stop: () => void; land: () => void } {
  let rows: HTMLElement[] = [];
  let row: HTMLElement | undefined;
  let from = 0;
  let to = 0;
  let y = 0;
  let waiting: ReturnType<typeof setTimeout> | undefined;

  const land = () => {
    clearTimeout(waiting);
    for (const each of rows)
      for (const name of ['transform', 'transition', 'z-index', 'box-shadow'])
        each.style.removeProperty(name);
    rows = [];
    // An order that comes from elsewhere ends a drag, which was about the old one.
    row = undefined;
  };
  /** How far the rows between `from` and `to` make room. */
  const makeRoom = () => {
    const height = row?.offsetHeight ?? 0;
    for (const [index, each] of rows.entries()) {
      if (each === row) continue;
      const isBelow = index > from && index <= to;
      const isAbove = index < from && index >= to;
      const way = isBelow ? -height : isAbove ? height : 0;
      each.style.transform = `translateY(${way}px)`;
    }
  };

  const stop = followFinger(list, {
    canStart: target => target.closest('[data-row-handle]') !== null,
    isOurs: way => Math.abs(way.y) >= Math.abs(way.x),
    onStart: target => {
      land();
      rows = [...list.querySelectorAll<HTMLElement>('[role="row"]')];
      row = rows.find(each => each.contains(target));
      from = to = row ? rows.indexOf(row) : 0;
      y = 0;
      for (const each of rows)
        if (each !== row) each.style.transition = STEP_ASIDE;
      if (!row) return;
      row.style.zIndex = '1';
      row.style.boxShadow = theme.shadow.dragged;
    },
    onMove: way => {
      if (!row) return;
      const first = rows[0]?.offsetTop ?? 0;
      const last = rows.at(-1)?.offsetTop ?? 0;
      y = Math.min(
        last - row.offsetTop,
        Math.max(first - row.offsetTop, way.y),
      );
      row.style.transform = `translateY(${y}px)`;
      const next = from + Math.round(y / row.offsetHeight);
      if (next === to) return;
      to = next;
      navigator.vibrate?.(5);
      makeRoom();
    },
    onEnd: (_, speed) => {
      if (!row) return;
      if (!speed) {
        to = from;
        makeRoom();
      }
      const place = (rows[to]?.offsetTop ?? 0) - row.offsetTop;
      play(
        row,
        { transform: `translateY(${y}px)` },
        { transform: `translateY(${place}px)` },
      );
      row.style.transform = `translateY(${place}px)`;
      row.style.removeProperty('box-shadow');
      if (to !== from) move(from, to);
      waiting = setTimeout(land, NO_ANSWER_AFTER);
    },
  });
  return {
    stop: () => {
      stop();
      land();
    },
    land,
  };
}
