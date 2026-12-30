/** How far a finger went since it was followed, or how fast it goes in pixels a millisecond. */
export type Way = { x: number; y: number };

type Following = {
  /** Whether a touch that starts here may be followed. */
  canStart?: (target: Element) => boolean;
  /** Whether it goes a way that is ours. Any other way scrolls the page as always. */
  isOurs: (way: Way) => boolean;
  onStart?: (target: Element) => void;
  onMove: (way: Way) => void;
  /** `speed` is that of the last moment. A phone that takes the touch away ends it with `null`. */
  onEnd: (way: Way, speed: Way | null) => void;
};

/** The speed of a finger is that of its last tenth of a second. */
const LAST_MOMENT = 100;
/** Less than this is a finger that rests, not one that goes somewhere. */
const SLACK = 4;

/** Follows one finger on `element` from the moment it goes our way. Returns how to stop. */
export function followFinger(
  element: HTMLElement,
  { canStart, isOurs, onStart, onMove, onEnd }: Following,
): () => void {
  const stop = new AbortController();
  const { signal } = stop;
  let finger: number | null = null;
  let isFollowing = false;
  let origin: Way = { x: 0, y: 0 };
  /** Where it was in the last moment. A quick flick may be one single move. */
  let seen: (Way & { at: number })[] = [];
  const note = ({ clientX, clientY }: Touch, at: number) => {
    seen = seen.filter(each => at - each.at <= LAST_MOMENT);
    seen.push({ x: clientX, y: clientY, at });
  };

  const touchOf = ({ changedTouches }: TouchEvent) =>
    [...changedTouches].find(({ identifier }) => identifier === finger);
  const wayTo = ({ clientX, clientY }: Touch): Way => ({
    x: clientX - origin.x,
    y: clientY - origin.y,
  });

  element.addEventListener(
    'touchstart',
    event => {
      const [touch] = event.changedTouches;
      // The only finger is a new one, so the end of the last one got lost with what it was on.
      if (finger !== null && event.touches.length === 1) {
        finger = null;
        if (isFollowing) onEnd({ x: 0, y: 0 }, null);
        isFollowing = false;
      }
      // A second finger changes nothing.
      if (finger !== null || !touch || event.touches.length > 1) return;
      if (canStart && !canStart(event.target as Element)) return;
      finger = touch.identifier;
      isFollowing = false;
      origin = { x: touch.clientX, y: touch.clientY };
      seen = [];
      note(touch, event.timeStamp);
    },
    { passive: true, signal },
  );
  element.addEventListener(
    'touchmove',
    event => {
      const touch = touchOf(event);
      if (!touch) return;
      note(touch, event.timeStamp);
      const way = wayTo(touch);
      if (!isFollowing) {
        if (way.x === 0 && way.y === 0) return;
        if (!isOurs(way) || !event.cancelable) {
          finger = null;
          return;
        }
        // From its first pixel, or the browser scrolls and keeps the touch.
        event.preventDefault();
        if (Math.hypot(way.x, way.y) < SLACK) return;
        isFollowing = true;
        // It starts where the finger is now, so nothing jumps.
        origin = { x: touch.clientX, y: touch.clientY };
        // What the finger came down on is no longer pressed.
        event.target?.dispatchEvent(
          new PointerEvent('pointercancel', {
            bubbles: true,
            pointerType: 'touch',
          }),
        );
        onStart?.(event.target as Element);
        return;
      }
      if (event.cancelable) event.preventDefault();
      onMove(way);
    },
    { passive: false, signal },
  );
  element.addEventListener(
    'touchend',
    event => {
      const touch = touchOf(event);
      if (!touch) return;
      finger = null;
      if (!isFollowing) return;
      isFollowing = false;
      const now = event.timeStamp;
      const last = seen.at(-1);
      // A finger that rested before it left throws nothing.
      const first = last && now - last.at < LAST_MOMENT ? seen[0] : undefined;
      const time = first ? Math.max(1, now - first.at) : 1;
      onEnd(wayTo(touch), {
        x: first ? (touch.clientX - first.x) / time : 0,
        y: first ? (touch.clientY - first.y) / time : 0,
      });
    },
    { signal },
  );
  element.addEventListener(
    'touchcancel',
    event => {
      const touch = touchOf(event);
      if (!touch) return;
      finger = null;
      if (isFollowing) onEnd(wayTo(touch), null);
      isFollowing = false;
    },
    { signal },
  );
  return () => stop.abort();
}
