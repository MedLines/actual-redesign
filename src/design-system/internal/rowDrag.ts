import { css } from '@emotion/css';

import { theme } from '../theme';

export type DropPlace = 'before' | 'after' | 'inside';
type Drop = { id: string; place: DropPlace };

const { color, corner, shadow } = theme;
const ghostClass = css({
  position: 'fixed',
  zIndex: 200,
  overflow: 'hidden',
  borderRadius: corner.row,
  background: color.card,
  boxShadow: shadow.dragged,
  pointerEvents: 'none',
});
const lineClass = css({
  position: 'fixed',
  zIndex: 201,
  height: '3px',
  borderRadius: corner.full,
  background: color.ink,
  pointerEvents: 'none',
});
const farEnough = 7;
const scrollEdge = 80;

/** Every row a row of this group can land beside, in the order of the page. */
export const rowsOf = (group: string) =>
  [
    ...document.querySelectorAll<HTMLElement>(
      `[data-movable-group="${CSS.escape(group)}"]`,
    ),
  ].filter(row => row.getClientRects().length > 0);

/** The row under the pointer or nearest to it. A holder with no row of the group takes it inside. */
function findDrop(group: string, x: number, y: number) {
  const holders = [
    ...document.querySelectorAll<HTMLElement>(
      `[data-movable-accepts~="${CSS.escape(group)}"]`,
    ),
  ].filter(
    holder =>
      !holder.querySelector(`[data-movable-group="${CSS.escape(group)}"]`),
  );
  const nearest = [...rowsOf(group), ...holders]
    .map(row => {
      const box = row.getBoundingClientRect();
      const dx = Math.max(box.left - x, 0, x - box.right);
      const dy = Math.max(box.top - y, 0, y - box.bottom);
      return { row, box, distance: Math.hypot(dx, dy) };
    })
    .toSorted((one, other) => one.distance - other.distance)[0];
  if (!nearest) return null;
  const { row, box } = nearest;
  const isHolder = holders.includes(row);
  const isAfter = y > box.top + box.height / 2;
  const place: DropPlace = isHolder ? 'inside' : isAfter ? 'after' : 'before';
  return {
    drop: { id: row.dataset.movableId ?? '', place },
    line: {
      left: box.left + 8,
      top: (place === 'before' ? box.top : box.bottom) - 1.5,
      width: box.width - 16,
    },
  };
}

/** Follows the mouse from a press on a row until it is let go. Escape puts the row back. */
export function followDrag(
  row: HTMLElement,
  press: PointerEvent,
  group: string,
  onDrop: (drop: Drop) => void,
): void {
  const id = row.dataset.movableId;
  let ghost: HTMLElement | null = null;
  let line: HTMLElement | null = null;
  let drop: Drop | null = null;

  const start = () => {
    const box = row.getBoundingClientRect();
    ghost = row.cloneNode(true) as HTMLElement;
    ghost.removeAttribute('data-movable-group');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.classList.add(ghostClass);
    Object.assign(ghost.style, {
      left: `${box.left}px`,
      top: `${box.top}px`,
      width: `${box.width}px`,
      maxHeight: '320px',
    });
    line = document.createElement('div');
    line.className = lineClass;
    document.body.append(ghost, line);
    row.dataset.dragging = '';
    // What was pressed is being moved now, so letting go must not open it.
    press.target?.dispatchEvent(
      new PointerEvent('pointercancel', {
        pointerId: press.pointerId,
        bubbles: true,
      }),
    );
  };
  const move = (event: PointerEvent) => {
    const dx = event.clientX - press.clientX;
    const dy = event.clientY - press.clientY;
    if (!ghost && Math.hypot(dx, dy) < farEnough) return;
    if (!ghost) start();
    event.preventDefault();
    window.getSelection()?.removeAllRanges();
    if (event.clientY < scrollEdge) window.scrollBy(0, -12);
    if (event.clientY > window.innerHeight - scrollEdge) window.scrollBy(0, 12);
    const found = findDrop(group, event.clientX, event.clientY);
    drop = found && found.drop.id !== id ? found.drop : null;
    if (ghost) ghost.style.translate = `0 ${dy}px`;
    if (line) {
      line.hidden = drop === null;
      if (found) {
        line.style.left = `${found.line.left}px`;
        line.style.top = `${found.line.top}px`;
        line.style.width = `${found.line.width}px`;
      }
    }
  };
  const end = (isDropped: boolean) => {
    stop.abort();
    if (!ghost) return;
    ghost.remove();
    line?.remove();
    delete row.dataset.dragging;
    window.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', swallow, true));
    if (isDropped && drop) onDrop(drop);
  };

  const stop = new AbortController();
  const { signal } = stop;
  window.addEventListener('pointermove', move, { signal });
  window.addEventListener('pointerup', () => end(true), { signal });
  window.addEventListener(
    'pointercancel',
    event => {
      if (event.isTrusted) end(false);
    },
    { signal },
  );
  window.addEventListener(
    'keydown',
    event => {
      if (event.key !== 'Escape' || !ghost) return;
      event.stopPropagation();
      end(false);
    },
    { capture: true, signal },
  );
}

function swallow(event: MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
}
