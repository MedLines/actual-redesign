import { media } from '../../theme';

import {
  enterPage,
  holdPage,
  moveCells,
  moveMarks,
  movePlaces,
  moveRows,
  moveSide,
} from './moves';
import {
  pageLists,
  type Picture,
  readMarks,
  readPageId,
  takePicture,
} from './picture';
import { readTokens, settle } from './play';

/** An answer to a press comes within this time. What changes later came by itself, and stays still. */
const ANSWER_TIME = 2500;

type Input = {
  kind: 'pointer' | 'key';
  at: number;
  x: number;
  y: number;
  /** The page that was open. */
  page?: string;
};
let last: Input | null = null;

/** Whether the last thing someone did was a press. After a key everything is there at once. */
export const wasPressed = (): boolean => last?.kind === 'pointer';
/** Where the last press was, so that what it opens can come from there. `null` after a key. */
export const pressedAt = (): { x: number; y: number } | null =>
  last?.kind === 'pointer' ? last : null;
/** Whether a part came on its own, and not with a page or a pop-up, which moves as a whole. */
export const cameAlone = (element: Element): boolean =>
  last?.page === readPageId() && !element.closest('[data-entering]');

let before: Picture | null = null;

/** What a part shows until its data is there. */
const isWaiting = () =>
  document.querySelector('[data-moves="page"] main [data-waiting]') !== null;

/** Most pages are there within this time. After it, the empty cards show that something loads. */
const PATIENCE = 250;
let waiting: ReturnType<typeof setTimeout> | undefined;
/** Lets the old page go, which stands over the new one until that is ready. */
let oldPage: (() => void)[] = [];
/** Lets the highlight in the sidebar go, which waits for the page so that both move as one. */
let highlight: (() => void)[] = [];
let waitingHighlight: ReturnType<typeof setTimeout> | undefined;

function moveHighlight(): void {
  clearTimeout(waitingHighlight);
  for (const start of highlight) start();
  highlight = [];
}
function holdHighlight(start: (() => void)[]): void {
  if (start.length === 0) return;
  moveHighlight();
  highlight = start;
  // No page may come, such as for a link that fails.
  waitingHighlight = setTimeout(moveHighlight, PATIENCE);
}

/** Keeps empty cards out of sight for a moment, so a page that is nearly there does not flash. */
function holdBack(): void {
  const page = document.querySelector('[data-moves="page"]');
  if (waiting || !page) return;
  page.toggleAttribute('data-coming', true);
  clearTimeout(waitingHighlight);
  waiting = setTimeout(letIn, PATIENCE);
}
function letIn(): void {
  moveHighlight();
  clearTimeout(waiting);
  waiting = undefined;
  for (const letGo of oldPage) letGo();
  oldPage = [];
  document.querySelector('[data-coming]')?.removeAttribute('data-coming');
}

function compare(): void {
  if (!before || !last || performance.now() - last.at > ANSWER_TIME) {
    before = null;
    return;
  }
  const old = before;
  const marks = readMarks(old.isSpent ? pageLists : undefined);
  const { direction, start, hasPageComing } = moveMarks(old.marks, marks);
  holdHighlight(start);
  const isSamePage = old.page?.id === readPageId();
  if (isSamePage && (hasPageComing || old.isSpent)) {
    // What still moves on this page goes on until the next one is there.
    before = { ...old, marks };
    return;
  }
  settle();
  const now = takePicture(old);
  const isPhone = window.matchMedia(media.phone.replace('@media ', '')).matches;
  if (!isSamePage) {
    oldPage.push(...holdPage(old, now, isPhone));
    // The new page comes in with what is on it, and not before.
    if (isWaiting()) {
      before = { ...old, marks: now.marks, content: [] };
      holdBack();
    } else {
      before = null;
      letIn();
      enterPage(old, now, isPhone);
    }
    return;
  }
  let hasMoved = movePlaces(old, now);
  if (old.scrolled === now.scrolled) {
    hasMoved = moveSide(old, now) || hasMoved;
    hasMoved = moveCells(old, now, direction) || moveRows(old, now) || hasMoved;
  }
  // One press has one answer. What is moving now cannot be measured again.
  before = { ...now, start: old.start, isSpent: hasMoved };
}

if (typeof window !== 'undefined') {
  const options = { capture: true, passive: true };
  window.addEventListener(
    'pointerdown',
    ({ clientX: x, clientY: y }) => {
      last = {
        kind: 'pointer',
        at: performance.now(),
        x,
        y,
        page: readPageId(),
      };
      document.documentElement.removeAttribute('data-by-key');
      if (waiting) letIn();
      else moveHighlight();
      if (isWatching) before = takePicture();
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
      last = { kind: 'key', at: performance.now(), x: 0, y: 0 };
      document.documentElement.setAttribute('data-by-key', '');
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
