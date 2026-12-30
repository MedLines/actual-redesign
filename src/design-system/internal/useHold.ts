import { useRef, type MouseEvent, type PointerEvent } from 'react';

const holdTime = 500;
const slack = 10;

/** A long press. The press that ends it does nothing else. */
export function useHold(onHold?: () => void) {
  const timer = useRef<number>(undefined);
  const start = useRef({ x: 0, y: 0 });
  const wasHeld = useRef(false);
  const stop = () => window.clearTimeout(timer.current);

  /** Wraps the normal press, so it does not follow a long one. */
  const unlessHeld = (onPress: () => void) => () => {
    if (!wasHeld.current) onPress();
  };
  const handlers = {
    onPointerDownCapture: (event: PointerEvent) => {
      wasHeld.current = false;
      start.current = { x: event.clientX, y: event.clientY };
      stop();
      timer.current = window.setTimeout(() => {
        wasHeld.current = true;
        // The phone answers that the finger has been there long enough.
        navigator.vibrate?.(10);
        onHold?.();
      }, holdTime);
    },
    onPointerMoveCapture: (event: PointerEvent) => {
      const { x, y } = start.current;
      if (Math.hypot(event.clientX - x, event.clientY - y) > slack) stop();
    },
    onPointerUpCapture: stop,
    onPointerCancelCapture: stop,
    onClickCapture: (event: MouseEvent) => {
      if (!wasHeld.current) return;
      event.preventDefault();
      event.stopPropagation();
    },
    // A phone would open the menu of a link.
    onContextMenu: (event: MouseEvent) => event.preventDefault(),
  };
  return { holdHandlers: onHold ? handlers : {}, unlessHeld };
}
