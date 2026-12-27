import {
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';

import { css } from '@emotion/css';

import { theme } from '../theme';
import { useIsCompact, useIsNarrow } from '../useMedia';

type ResizablePanelProps = {
  /** What gets wider or narrower, for screen readers. */
  label: string;
  /** In pixels, once someone chose it. Until then it follows the window. */
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  /** Takes the width of icons, for a collapsed `Sidebar`. In a window under 900 wide it always does. */
  isCollapsed?: boolean;
  /** `undefined` after a double click, which goes back to the width that follows the window. */
  onResize: (width: number | undefined) => void;
  children: ReactNode;
};

const panelClass = css({ position: 'relative' });
const collapsedClass = css({ width: '76px' });
// Inside the panel: over the page beside it, Chrome leaves a strip of the page before.
const handleClass = css({
  position: 'absolute',
  zIndex: 10,
  insetBlock: 0,
  right: 0,
  width: theme.space[8],
  cursor: 'col-resize',
  touchAction: 'none',
  outline: 'none',
  '&::after': {
    content: '""',
    position: 'absolute',
    insetBlock: 0,
    right: 0,
    width: '2px',
    background: theme.color.inkFaint,
    opacity: 0,
  },
  '&:hover::after, &[data-dragging]::after': { opacity: 0.4 },
  '&:focus-visible::after': { background: theme.color.focus, opacity: 1 },
});

/** A column at the side whose edge you drag, or move with the arrow keys. */
export function ResizablePanel({
  label,
  width: chosenWidth,
  minWidth = 220,
  maxWidth = 420,
  isCollapsed = false,
  onResize,
  children,
}: ResizablePanelProps) {
  const [start, setStart] = useState<{ x: number; width: number } | null>(null);
  const [dragged, setDragged] = useState<number | null>(null);
  const isNarrow = useIsNarrow();
  const isCompact = useIsCompact();
  const width = chosenWidth ?? (isCompact ? 232 : 264);
  const clamp = (next: number) =>
    Math.round(Math.min(maxWidth, Math.max(minWidth, next)));

  const drag = (event: PointerEvent) => {
    if (start) setDragged(clamp(start.width + event.clientX - start.x));
  };
  const drop = () => {
    if (dragged !== null && dragged !== width) onResize(dragged);
    setStart(null);
    setDragged(null);
  };
  const step = (event: KeyboardEvent) => {
    const steps: Record<string, number> = {
      ArrowLeft: width - 16,
      ArrowRight: width + 16,
      Home: minWidth,
      End: maxWidth,
    };
    const next = steps[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onResize(clamp(next));
  };

  if (isCollapsed || isNarrow) {
    return <div className={collapsedClass}>{children}</div>;
  }
  return (
    <div className={panelClass} style={{ width: dragged ?? width }}>
      {children}
      <div
        role="separator"
        tabIndex={0}
        aria-label={label}
        aria-orientation="vertical"
        aria-valuenow={dragged ?? width}
        aria-valuemin={minWidth}
        aria-valuemax={maxWidth}
        className={handleClass}
        data-dragging={start ? true : undefined}
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId);
          setStart({ x: event.clientX, width });
        }}
        onPointerMove={drag}
        onPointerUp={drop}
        onPointerCancel={drop}
        onDoubleClick={() => onResize(undefined)}
        onKeyDown={step}
      />
    </div>
  );
}
