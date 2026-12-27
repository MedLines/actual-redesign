import { useState, type PointerEvent, type RefObject } from 'react';

import {
  gridColumns,
  gridGap,
  gridRowHeight,
  isSameArea,
  movedBy,
  resizedBy,
  type GridArea,
} from './cardGridMath';

export type GridDragKind = 'move' | 'resize';
type Drag = {
  id: string;
  kind: GridDragKind;
  from: GridArea;
  start: { x: number; y: number };
  offset: { x: number; y: number };
  /** Where it lands when it is let go. */
  target: GridArea;
  isMoving: boolean;
};

const farEnough = 7;
const notDraggedFrom = 'input, textarea, select, [role="menu"]';

/** Follows the mouse while a card moves or changes its size, in steps of the grid. */
export function useGridDrag(
  gridRef: RefObject<HTMLElement | null>,
  onDrop: (id: string, kind: GridDragKind, target: GridArea) => void,
) {
  const [drag, setDrag] = useState<Drag | null>(null);

  const press = (
    event: PointerEvent<HTMLElement>,
    id: string,
    kind: GridDragKind,
    from: GridArea,
  ) => {
    const isMouse = event.pointerType !== 'touch' && event.button === 0;
    if (!isMouse || (event.target as Element).closest(notDraggedFrom)) return;
    setDrag({
      id,
      kind,
      from,
      start: { x: event.clientX, y: event.clientY },
      offset: { x: 0, y: 0 },
      target: from,
      isMoving: false,
    });
  };

  const move = (event: PointerEvent<HTMLElement>) => {
    if (!drag || !gridRef.current) return;
    if (event.buttons === 0) {
      setDrag(null);
      return;
    }
    const offset = {
      x: event.clientX - drag.start.x,
      y: event.clientY - drag.start.y,
    };
    if (!drag.isMoving && Math.hypot(offset.x, offset.y) < farEnough) return;
    if (!drag.isMoving) event.currentTarget.setPointerCapture(event.pointerId);
    const column = (gridRef.current.clientWidth + gridGap) / gridColumns;
    const change = drag.kind === 'move' ? movedBy : resizedBy;
    setDrag({
      ...drag,
      isMoving: true,
      offset,
      target: change(
        drag.from,
        Math.round(offset.x / column),
        Math.round(offset.y / (gridRowHeight + gridGap)),
      ),
    });
  };

  const release = () => {
    if (drag?.isMoving && !isSameArea(drag.from, drag.target)) {
      onDrop(drag.id, drag.kind, drag.target);
    }
    setDrag(null);
  };

  return {
    drag: drag?.isMoving ? drag : null,
    press,
    handlers: {
      onPointerMove: move,
      onPointerUp: release,
      onPointerCancel: () => setDrag(null),
    },
  };
}
