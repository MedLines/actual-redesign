import { theme } from '../../theme';
import { leaveField } from '../leaveField';

import { followFinger } from './followFinger';
import { play } from './play';

/** Let go below this part of its height, it closes. */
const FAR_ENOUGH = 0.4;
/** Thrown faster than this, in pixels a millisecond, it closes from anywhere. */
const FAST_ENOUGH = 0.5;
/** Long enough for a sheet that is in the address to be gone from there. */
const REFUSED_AFTER = 400;

const down = (y: number) => `translateY(${y}px)`;

/** Whether a finger that goes down here has nothing to scroll back first. */
function canDrag(target: Element, box: HTMLElement, hasTyped: boolean) {
  if (box.hasAttribute('data-exiting')) return false;
  // The title stays in place while the rest scrolls, so it always takes hold.
  const isTitle = target.closest('header') !== null;
  if (hasTyped && !isTitle) return false;
  for (
    let each: Element | null = target;
    each && each !== box;
    each = each.parentElement
  ) {
    if (each instanceof HTMLInputElement && each.type === 'range') return false;
    const { overflowY, touchAction } = getComputedStyle(each);
    // It is dragged itself, such as the handle of a row.
    if (touchAction === 'none') return false;
    const scrolls = overflowY === 'auto' || overflowY === 'scroll';
    if (scrolls && each.scrollTop > 0 && !isTitle) return false;
  }
  return true;
}

/**
 * Lets a finger pull a sheet down. It follows the finger, the page behind it
 * gets lighter on the way, and let go it closes or returns. Returns how to stop.
 */
export function dragDown(box: HTMLElement, close: () => void): () => void {
  const veil = box.parentElement;
  let from = 0;
  let y = 0;
  /** A form keeps what was typed only once it is saved, so a flick in it closes nothing. */
  let hasTyped = false;
  let refused: ReturnType<typeof setTimeout> | undefined;

  const clear = () => {
    box.style.removeProperty('transform');
    veil?.style.removeProperty('background');
  };
  const goBack = () => {
    play(
      box,
      { transform: down(y) },
      { transform: 'none' },
      { time: 'sheet', curve: 'sheet' },
    );
    if (veil) {
      const { backgroundColor } = getComputedStyle(veil);
      veil.style.removeProperty('background');
      play(
        veil,
        { backgroundColor },
        { backgroundColor: getComputedStyle(veil).backgroundColor },
      );
    }
    clear();
  };
  const goOn = (speed: number) => {
    const left = box.offsetHeight - y;
    const duration = Math.min(280, Math.max(140, left / Math.max(speed, 1)));
    const movement = play(
      box,
      { transform: down(y) },
      { transform: down(box.offsetHeight) },
      { duration, fill: 'both' },
    );
    leaveField();
    close();
    // Something may still ask before it closes.
    refused = setTimeout(() => {
      if (!box.isConnected || box.hasAttribute('data-exiting')) return;
      movement?.cancel();
      goBack();
    }, REFUSED_AFTER);
  };

  const noteTyping = ({ target }: Event) => {
    if (target instanceof Element && target.closest('form')) hasTyped = true;
  };
  box.addEventListener('input', noteTyping);
  const stop = followFinger(box, {
    canStart: target => canDrag(target, box, hasTyped),
    isOurs: way => way.y > 0 && way.y > Math.abs(way.x),
    onStart: () => {
      // It may still be on its way up, or back.
      from = new DOMMatrix(getComputedStyle(box).transform).f;
      for (const movement of box.getAnimations()) movement.finish();
      y = from;
      box.style.transform = down(y);
    },
    onMove: way => {
      y = Math.max(0, from + way.y);
      box.style.transform = down(y);
      if (!veil) return;
      const share = Math.round(100 * (1 - y / box.offsetHeight));
      veil.style.background = `color-mix(in srgb, ${theme.veil.sheet} ${share}%, transparent)`;
    },
    onEnd: (_, speed) => {
      const isFar = y > box.offsetHeight * FAR_ENOUGH;
      const isGoingUp = speed !== null && speed.y < -0.1;
      const isThrown = speed !== null && speed.y > FAST_ENOUGH;
      if (speed && (isThrown || (isFar && !isGoingUp))) goOn(speed.y);
      else goBack();
    },
  });
  return () => {
    clearTimeout(refused);
    box.removeEventListener('input', noteTyping);
    stop();
  };
}
