import { useEffect, useRef, useState, type ReactNode } from 'react';

import { css } from '@emotion/css';

import { motion } from '../motion';
import { theme } from '../theme';

import { Icon } from './Icon';
import { VisuallyHidden } from './VisuallyHidden';

type PullToRefreshProps = {
  /** What happens, for screen readers: `Syncing`. */
  label: string;
  /** The circle stays until this is done. */
  onRefresh: () => Promise<void>;
  children: ReactNode;
};

const farEnough = 64;
const furthest = 88;

const frameClass = css({ position: 'relative' });
const circleClass = css({
  position: 'absolute',
  zIndex: 6,
  top: '-48px',
  left: '50%',
  display: 'grid',
  placeItems: 'center',
  width: theme.space[40],
  height: theme.space[40],
  marginLeft: `-${theme.space[20]}`,
  borderRadius: theme.corner.full,
  background: theme.color.card,
  boxShadow: theme.shadow.card,
});
const releasedClass = css(motion.move);

/** Syncs when you pull the page down from its top, on a touch screen. Keep a button that does the same. */
export function PullToRefresh({
  label,
  onRefresh,
  children,
}: PullToRefreshProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const refreshRef = useRef(onRefresh);
  const [distance, setDistance] = useState(0);
  const [state, setState] = useState<'idle' | 'pulling' | 'busy'>('idle');

  useEffect(() => {
    refreshRef.current = onRefresh;
  }, [onRefresh]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || state === 'busy') return;
    const stop = new AbortController();
    const { signal } = stop;
    let start: number | null = null;
    let pulled = 0;
    const show = (next: number) => {
      pulled = next;
      setDistance(next);
    };

    frame.addEventListener(
      'touchstart',
      event => {
        const isAtTop = window.scrollY <= 0 && event.touches.length === 1;
        start = isAtTop ? (event.touches[0]?.clientY ?? null) : null;
      },
      { passive: true, signal },
    );
    frame.addEventListener(
      'touchmove',
      event => {
        const touch = event.touches[0];
        if (start === null || !touch) return;
        const moved = touch.clientY - start;
        if (moved <= 0) {
          show(0);
          return;
        }
        // Not passive: the page of the browser must not bounce as well.
        if (event.cancelable) event.preventDefault();
        show(Math.min(furthest, moved * 0.5));
      },
      { passive: false, signal },
    );
    const release = () => {
      const isFarEnough = pulled >= farEnough;
      start = null;
      show(isFarEnough ? farEnough : 0);
      if (!isFarEnough) return;
      setState('busy');
      void refreshRef.current().finally(() => {
        setState('idle');
        setDistance(0);
      });
    };
    frame.addEventListener('touchend', release, { signal });
    frame.addEventListener('touchcancel', release, { signal });
    return () => stop.abort();
  }, [state]);

  const isBusy = state === 'busy';
  return (
    <div ref={frameRef} className={frameClass}>
      {(distance > 0 || isBusy) && (
        <div
          className={`${circleClass} ${isBusy ? releasedClass : ''}`}
          style={{ transform: `translateY(${distance}px)` }}
        >
          <span style={{ rotate: `${distance * 3}deg` }}>
            <Icon name="sync" size={18} isTurning={isBusy} />
          </span>
        </div>
      )}
      <VisuallyHidden>
        <span role="status">{isBusy ? label : ''}</span>
      </VisuallyHidden>
      {children}
    </div>
  );
}
