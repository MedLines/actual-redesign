import { followFinger, type Way } from './followFinger';
import { play } from './play';

const FAR_ENOUGH = 72;
const FAST_ENOUGH = 0.4;

const at = ({ x, y }: Way) => `translate(${x}px, ${y}px)`;

/** Lets a finger push something small off the screen, down or to a side. Returns how to stop. */
export function swipeAway(
  element: HTMLElement,
  remove: () => void,
): () => void {
  let isSideways = false;
  let place: Way = { x: 0, y: 0 };
  return followFinger(element, {
    isOurs: ({ x, y }) => {
      isSideways = Math.abs(x) > Math.abs(y);
      return isSideways || y > 0;
    },
    onStart: () => {
      for (const movement of element.getAnimations()) movement.finish();
    },
    onMove: ({ x, y }) => {
      place = isSideways ? { x, y: 0 } : { x: 0, y: Math.max(0, y) };
      element.style.transform = at(place);
    },
    onEnd: (_, speed) => {
      const way = isSideways ? place.x : place.y;
      const pace = (isSideways ? speed?.x : speed?.y) ?? 0;
      const isThrown = Math.abs(pace) > FAST_ENOUGH && pace * way > 0;
      // Down it has little way to go.
      const enough = isSideways ? FAR_ENOUGH : element.offsetHeight / 3;
      const isGone = speed && (isThrown || Math.abs(way) > enough);
      const from = { transform: at(place) };
      const side = Math.sign(way) * window.innerWidth;
      const end = isSideways
        ? { x: side, y: 0 }
        : { x: 0, y: element.offsetHeight * 2 };
      element.style.removeProperty('transform');
      place = { x: 0, y: 0 };
      if (!isGone) {
        play(element, from, { transform: 'none' });
        return;
      }
      const movement = play(
        element,
        from,
        { transform: at(end) },
        { time: 'fast', fill: 'both' },
      );
      if (movement) movement.onfinish = remove;
      else remove();
    },
  });
}
