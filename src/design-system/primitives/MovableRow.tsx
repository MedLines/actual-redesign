import type { KeyboardEvent, PointerEvent, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { announce } from '../internal/announce';
import { followDrag, rowsOf, type DropPlace } from '../internal/rowDrag';

export type { DropPlace };

type MovableRowProps = {
  /** Rows of one group land before or after each other, `account`. */
  group: string;
  /** Groups whose rows can go inside this one while it has none, for the card of an empty group. */
  accepts?: readonly string[];
  id: string;
  /** Its name, for a screen reader. */
  label: string;
  onMove: (id: string, targetId: string, place: DropPlace) => void;
  /** An `AccountItem`, a `TableRow`, or a `Card` with all its rows. */
  children: ReactNode;
};

const rowClass = css({ '&[data-dragging]': { opacity: 0.4 } });
const notDraggedFrom = 'input, select, textarea, [role="menu"]';

/** Lets a row move by dragging it with the mouse, or with Alt and the arrow up or down. A list with handles is a `ReorderableList`. */
export function MovableRow({
  group,
  accepts,
  id,
  label,
  onMove,
  children,
}: MovableRowProps) {
  const { t } = useTranslation();

  const press = (event: PointerEvent<HTMLElement>) => {
    const isFromInside =
      event.target instanceof Element &&
      event.target.closest('[data-movable-id]') !== event.currentTarget;
    const isMouse = event.pointerType !== 'touch' && event.button === 0;
    if (!isMouse || isFromInside) return;
    if ((event.target as Element).closest(notDraggedFrom)) return;
    followDrag(event.currentTarget, event.nativeEvent, group, drop =>
      onMove(id, drop.id, drop.place),
    );
  };

  const step = (event: KeyboardEvent<HTMLElement>) => {
    const isUp = event.key === 'ArrowUp';
    if (!event.altKey || (!isUp && event.key !== 'ArrowDown')) return;
    event.preventDefault();
    event.stopPropagation();
    const ids = rowsOf(group).map(row => row.dataset.movableId);
    const target = ids[ids.indexOf(id) + (isUp ? -1 : 1)];
    if (target === undefined) return;
    onMove(id, target, isUp ? 'before' : 'after');
    announce(t('{{name}} moved', { name: label }));
    const focused = document.activeElement;
    // A row that lands in another card is drawn anew, and loses the focus.
    requestAnimationFrame(() => {
      const row = rowsOf(group).find(each => each.dataset.movableId === id);
      const next = focused?.isConnected
        ? focused
        : row?.querySelector('a, button, input');
      if (next instanceof HTMLElement) next.focus();
    });
  };

  return (
    <div
      className={rowClass}
      data-movable-group={group}
      data-movable-accepts={accepts?.join(' ')}
      data-movable-id={id}
      onPointerDownCapture={press}
      onKeyDown={step}
      onDragStart={event => event.preventDefault()}
    >
      {children}
    </div>
  );
}
