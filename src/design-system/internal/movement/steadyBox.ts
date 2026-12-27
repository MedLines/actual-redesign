import { play } from './play';
import { wasPressed } from './watch';
import { withoutScrollbar } from './withoutScrollbar';

type Size = { width: number; height: number; top: number };

/** How close to the edge of the window it may come. */
const EDGE = 24;

/**
 * Lets a pop-up change size with what is in it, whatever made that change. Its
 * title, tabs and close button stay where they are and only the lower edge
 * moves, so nothing slips away from under the pointer. It goes up only when
 * there is no room left below. Returns how to stop.
 */
export function keepSteady(
  box: HTMLElement,
  { isCentred }: { isCentred: boolean },
): (() => void) | undefined {
  const dialog = box.querySelector<HTMLElement>(
    '[role="dialog"], [role="alertdialog"]',
  );
  const veil = box.parentElement;
  if (!dialog || !veil || typeof ResizeObserver === 'undefined') return;

  const start = box.offsetTop;
  let movement: Animation | undefined;
  let changesWidth = false;

  /** Puts it where it belongs for its height. */
  const place = (height: number): number => {
    if (!isCentred) return 0;
    const lowest = veil.clientHeight - height - EDGE;
    const top = Math.max(EDGE, Math.min(start, lowest));
    box.style.alignSelf = 'start';
    box.style.marginTop = `${top}px`;
    return top;
  };
  const read = (): Size => ({
    width: box.offsetWidth,
    height: box.offsetHeight,
    top: isCentred ? box.offsetTop : 0,
  });
  const look = ({ width, height, top }: Size): Keyframe => ({
    width: `${width}px`,
    height: `${height}px`,
    ...(isCentred && { marginTop: `${top}px` }),
  });
  let last = read();
  place(last.height);

  const follow = () => {
    // Words break anew while it gets wider. That is its own doing, and it looks again when it is done.
    if (changesWidth && movement?.playState === 'running') return;
    // In the middle of a change it goes on from where it is.
    const from = movement?.playState === 'running' ? read() : last;
    movement?.cancel();
    movement = undefined;
    const { width, height } = read();
    last = { width, height, top: place(height) };
    const isOpening = box.hasAttribute('data-entering');
    const isClosing = box.hasAttribute('data-exiting');
    const isSame =
      Math.abs(from.height - height) < 1 && Math.abs(from.width - width) < 1;
    if (isSame || isOpening || isClosing || !wasPressed()) return;
    changesWidth = Math.abs(from.width - width) >= 1;
    withoutScrollbar(dialog, () => {
      movement = play(box, look(from), look(last), { curve: 'move' });
      if (changesWidth) movement?.addEventListener('finish', follow);
      return movement;
    });
  };

  // The parts of the dialog and not the box, which changes all the time while it moves.
  const observer = new ResizeObserver(follow);
  for (const part of dialog.children) observer.observe(part);
  return () => {
    observer.disconnect();
    movement?.cancel();
  };
}
