import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';

import { ChartTip } from './ChartTip';
import { isGoingByKey } from './movement/watch';

type Tip = {
  mark: Element;
  text: string;
  place: { middle: number; top: number; bottom: number };
};

/** A pointer that only passes by calls up nothing. */
const FIRST_WAIT = 120;
/** For this long after a tip the next one does not wait, so you can go along a chart. */
const STILL_READING = 300;

/** Only one tip shows, also where each bar of a table has its own. */
const reading: { hide?: () => void; lastShown: number } = {
  lastShown: -Infinity,
};

/** What a mark says and where it stands, as it is drawn now. */
function readTip(mark: Element): Tip {
  const box = mark.getBoundingClientRect();
  // A day has its pictures at the bottom. The tip stands just above them, and not over the pictures of the week before.
  const above = mark.querySelector('[data-tip-above]') ?? mark;
  return {
    mark,
    text: mark.getAttribute('data-tip') ?? '',
    place: {
      middle: box.left + box.width / 2,
      top: above.getBoundingClientRect().top,
      bottom: box.bottom,
    },
  };
}

const isSame = (a: Tip, b: Tip) =>
  a.text === b.text &&
  a.place.middle === b.place.middle &&
  a.place.top === b.place.top;

/** One tip for a whole chart. It is there while you point at a mark or reach it with a key, and never past the edge of the window. */
export function useChartTip(): {
  tipFor: (text: string) => {
    'data-tip': string;
    onPointerEnter: (event: PointerEvent) => void;
    onPointerLeave: (event: PointerEvent) => void;
    onPointerDownCapture: () => void;
    onFocus: (event: FocusEvent) => void;
    onBlur: () => void;
  };
  tip: ReactNode;
} {
  const [tip, setTip] = useState<Tip | null>(null);
  const waiting = useRef<number>(undefined);
  const mark = tip?.mark;

  useEffect(() => () => window.clearTimeout(waiting.current), []);

  useEffect(() => {
    if (!mark) return;
    const hide = () => setTip(null);
    reading.hide?.();
    reading.hide = hide;
    // A key brings a mark into sight as well, and the tip goes with it.
    const onScroll = () => {
      const isReached = isGoingByKey() && mark.contains(document.activeElement);
      setTip(isReached ? readTip(mark) : null);
    };
    const onPress = (event: Event) => {
      // A finger shows the tip with the same touch.
      const isTouch =
        (event as globalThis.PointerEvent).pointerType !== 'mouse';
      if (!(isTouch && mark.contains(event.target as Node))) hide();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') hide();
    };
    // The page may change under a pointer that rests on it, and no event tells.
    const observer = new MutationObserver(() => {
      setTip(shown => {
        // Taking the tip away changes the page as well, and must not bring it back.
        if (!shown || !mark.isConnected) return null;
        const now = readTip(mark);
        return isSame(now, shown) ? shown : now;
      });
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributeFilter: ['data-tip'],
    });
    document.addEventListener('pointerdown', onPress, true);
    document.addEventListener('scroll', onScroll, true);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('blur', hide);
    return () => {
      reading.lastShown = performance.now();
      if (reading.hide === hide) reading.hide = undefined;
      observer.disconnect();
      document.removeEventListener('pointerdown', onPress, true);
      document.removeEventListener('scroll', onScroll, true);
      document.removeEventListener('keydown', onKey, true);
      window.removeEventListener('blur', hide);
    };
  }, [mark]);

  const show = (next: Element, wait = 0) => {
    window.clearTimeout(waiting.current);
    if (wait === 0) setTip(readTip(next));
    else
      waiting.current = window.setTimeout(() => {
        if (next.isConnected) setTip(readTip(next));
      }, wait);
  };
  const leave = () => {
    window.clearTimeout(waiting.current);
    // The mark beside it is reached in the same moment, before this tip is gone.
    if (tip) reading.lastShown = performance.now();
    setTip(null);
  };

  return {
    tipFor: text => ({
      'data-tip': text,
      onPointerEnter: event => {
        const isReading =
          event.pointerType === 'touch' ||
          tip !== null ||
          performance.now() - reading.lastShown < STILL_READING;
        show(event.currentTarget, isReading ? 0 : FIRST_WAIT);
      },
      onPointerLeave: ({ pointerType, currentTarget }) => {
        // A finger has no way to rest on a mark, so the tip stays until the next touch, unless this one opens something.
        const opensMore = currentTarget.querySelector('button') !== null;
        if (pointerType !== 'touch' || opensMore) leave();
      },
      // A quick press comes before the tip, which then stays away.
      onPointerDownCapture: () => window.clearTimeout(waiting.current),
      // A press gives the focus too, and so does a dialog that closes.
      onFocus: event => {
        if (isGoingByKey()) show(event.currentTarget);
      },
      onBlur: leave,
    }),
    tip: tip && <ChartTip text={tip.text} place={tip.place} />,
  };
}
