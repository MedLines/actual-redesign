import { media } from '../../theme';

import {
  moveCells,
  moveMarks,
  movePage,
  movePlaces,
  moveRows,
  moveSide,
} from './moves';
import { type Picture, takePicture } from './picture';
import { prefersLessMotion, readTokens } from './play';

/** An answer to a press comes within this time. What changes later came by itself, and stays still. */
const ANSWER_TIME = 2500;

let last: { kind: 'pointer' | 'key'; at: number } | null = null;

/** Whether the last thing someone did was a press. With the keyboard only figures and bars move. */
export const wasPressed = (): boolean => last?.kind === 'pointer';
/** Nothing plays on the first load. */
export const hasInteracted = (): boolean => last !== null;

let before: Picture | null = null;

/** What a part shows until its data is there. */
const isWaiting = () => document.querySelector('main [data-waiting]') !== null;

/** Most pages are there within this time. After it, the empty cards show that something loads. */
const PATIENCE = 250;
let waiting: ReturnType<typeof setTimeout> | undefined;

/** Keeps empty cards out of sight for a moment, so a page that is nearly there does not flash. */
function holdBack(): void {
  const page = document.querySelector('[data-moves="page"]');
  if (waiting || !page) return;
  page.toggleAttribute('data-coming', true);
  waiting = setTimeout(letIn, PATIENCE);
}
function letIn(): void {
  clearTimeout(waiting);
  waiting = undefined;
  document.querySelector('[data-coming]')?.removeAttribute('data-coming');
}

function compare(): void {
  if (!before || !last || performance.now() - last.at > ANSWER_TIME) {
    before = null;
    return;
  }
  const now = takePicture();
  const old = before;
  const direction = moveMarks(old, now);
  if (old.page?.id !== now.page?.id) {
    // The new page comes in with what is on it, and not before.
    if (isWaiting()) {
      before = { ...old, marks: now.marks };
      holdBack();
    } else {
      before = null;
      letIn();
      movePage(
        old,
        now,
        window.matchMedia(media.phone.replace('@media ', '')).matches,
      );
    }
    return;
  }
  let hasMoved = movePlaces(old, now);
  if (old.scrolled === now.scrolled) {
    hasMoved = moveSide(old, now) || hasMoved;
    hasMoved = moveCells(old, now, direction) || moveRows(old, now) || hasMoved;
  }
  // One press has one answer. What is moving now cannot be measured again.
  before = hasMoved ? null : now;
}

if (typeof window !== 'undefined') {
  const options = { capture: true, passive: true };
  window.addEventListener(
    'pointerdown',
    () => {
      last = { kind: 'pointer', at: performance.now() };
      if (isWatching && !prefersLessMotion()) before = takePicture();
    },
    options,
  );
  window.addEventListener(
    'pointerup',
    () => {
      if (last?.kind === 'pointer') last.at = performance.now();
    },
    options,
  );
  window.addEventListener(
    'keydown',
    ({ key }) => {
      if (/^(Shift|Control|Alt|Meta)/.test(key)) return;
      last = { kind: 'key', at: performance.now() };
      before = null;
    },
    options,
  );
}

let isWatching = false;

/**
 * Compares the page before a press with the page after it, and moves only what
 * changed. A new screen gets this without writing anything, from the parts it
 * is made of. Returns how to stop.
 */
export function watchMovement(): () => void {
  isWatching = true;
  const waiting = setTimeout(readTokens, 1000);
  const observer = new MutationObserver(() => {
    if (before) compare();
  });
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributeFilter: ['data-mark', 'data-page'],
  });
  return () => {
    isWatching = false;
    letIn();
    clearTimeout(waiting);
    before = null;
    observer.disconnect();
  };
}
