import {
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { announce } from '../internal/announce';
import {
  gridColumns,
  gridGap,
  gridRowHeight,
  isSameArea,
  movedBy,
  resizedBy,
  type GridArea,
  type GridPlace,
  type GridSize,
} from '../internal/cardGridMath';
import { useGridDrag, type GridDragKind } from '../internal/useGridDrag';
import { media, theme } from '../theme';

const { color, corner, shadow } = theme;

export type CardGridItem = GridArea & {
  id: string;
  /** Its name, for a screen reader. */
  label: string;
  /** A `Card` with `isStretched`. */
  content: ReactNode;
};

type CardGridProps = {
  /** Places and sizes count in columns, twelve to a line, and in rows. */
  items: readonly CardGridItem[];
  /** Without these two the cards stay where they are. */
  onMove?: (id: string, place: GridPlace) => void;
  onResize?: (id: string, size: GridSize) => void;
};

const gridClass = css({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: gridGap,
  [media.wide]: {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gridAutoRows: gridRowHeight,
    gridAutoFlow: 'dense',
  },
  [media.roomy]: {
    gridTemplateColumns: `repeat(${gridColumns}, minmax(0, 1fr))`,
  },
});
const itemClass = css({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  minHeight: '152px',
  [media.wide]: {
    gridColumn: 'span var(--grid-half)',
    gridRow: 'span var(--grid-height)',
  },
  [media.roomy]: { gridArea: 'var(--grid-area)' },
});
const movingClass = css({
  zIndex: 2,
  borderRadius: corner.card,
  boxShadow: shadow.dragged,
  userSelect: 'none',
});
const targetClass = css({
  gridArea: 'var(--grid-area)',
  borderRadius: corner.card,
  background: color.track,
});
const cornerClass = css({
  display: 'none',
  position: 'absolute',
  right: 0,
  bottom: 0,
  width: '28px',
  height: '28px',
  cursor: 'nwse-resize',
  '&::after': {
    content: '""',
    position: 'absolute',
    right: '9px',
    bottom: '9px',
    width: '9px',
    height: '9px',
    borderRight: `2px solid ${color.inkFaint}`,
    borderBottom: `2px solid ${color.inkFaint}`,
    borderBottomRightRadius: corner.check,
    opacity: 0,
  },
  '*:hover > &::after': { opacity: 0.6 },
  [media.roomy]: { display: 'block' },
});

const areaStyle = ({ x, y, width, height }: GridArea) =>
  ({
    '--grid-area': `${y + 1} / ${x + 1} / span ${height} / span ${width}`,
    '--grid-half': width > gridColumns / 2 ? 2 : 1,
    '--grid-height': height,
  }) as CSSProperties;

const arrows: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/**
 * Cards a person arranges: by dragging a card or its corner with the mouse, or
 * with Alt and the arrows, and Shift for the size. Smaller windows show them in order.
 */
export function CardGrid({ items, onMove, onResize }: CardGridProps) {
  const { t } = useTranslation();
  const gridRef = useRef<HTMLDivElement>(null);
  const change = (id: string, kind: GridDragKind, area: GridArea) => {
    if (kind === 'move') onMove?.(id, { x: area.x, y: area.y });
    else onResize?.(id, { width: area.width, height: area.height });
  };
  const { drag, press, handlers } = useGridDrag(gridRef, change);

  const step = (event: KeyboardEvent, item: CardGridItem) => {
    const arrow = arrows[event.key];
    const kind = event.shiftKey ? 'resize' : 'move';
    if (!event.altKey || !arrow || !(event.shiftKey ? onResize : onMove)) {
      return;
    }
    event.preventDefault();
    const next = (event.shiftKey ? resizedBy : movedBy)(item, ...arrow);
    if (isSameArea(item, next)) return;
    change(item.id, kind, next);
    announce(
      kind === 'move'
        ? t('{{name}} moved', { name: item.label })
        : t('{{name}} is {{width}} wide and {{height}} high', {
            name: item.label,
            width: next.width,
            height: next.height,
          }),
    );
  };

  const styleOf = (item: CardGridItem): CSSProperties => {
    if (drag?.id !== item.id) return areaStyle(item);
    const { x, y } = drag.offset;
    return drag.kind === 'move'
      ? { ...areaStyle(item), translate: `${x}px ${y}px` }
      : {
          ...areaStyle(item),
          width: `calc(100% + ${x}px)`,
          height: `calc(100% + ${y}px)`,
        };
  };

  return (
    <div ref={gridRef} className={gridClass}>
      {drag && <div className={targetClass} style={areaStyle(drag.target)} />}
      {items
        .toSorted((one, other) => one.y - other.y || one.x - other.x)
        .map(item => (
          <div
            key={item.id}
            className={`${itemClass} ${drag?.id === item.id ? movingClass : ''}`}
            style={styleOf(item)}
            onPointerDown={event =>
              onMove && press(event, item.id, 'move', item)
            }
            onKeyDown={event => step(event, item)}
            {...handlers}
          >
            {item.content}
            {onResize && (
              <span
                className={cornerClass}
                onPointerDown={event => {
                  event.stopPropagation();
                  press(event, item.id, 'resize', item);
                }}
              />
            )}
          </div>
        ))}
    </div>
  );
}
