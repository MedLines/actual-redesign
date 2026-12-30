/**
 * What a part can say about itself with `data-moves`:
 * - `page`: the content of the window, with `data-page`, `data-order` and `data-depth`
 * - `place`: what a switch changes, with `data-order`
 * - `side`: the column beside the cards
 * - `block` and `row`: a card, and a line in it
 * - `form`: a row while someone changes it, in the place of that row
 * - `dialog`: the box of a pop-up
 * - `line`: stays where it is, and has cells that move
 * - `cell`: a column of a row or a line, with `data-side`: `end` when it ends at the same edge, `bar` when others cross its way, so it fades
 */
export type Kind =
  | 'page'
  | 'place'
  | 'side'
  | 'dialog'
  | 'block'
  | 'row'
  | 'form'
  | 'line'
  | 'cell';

export type Seen = {
  element: HTMLElement;
  kind: Kind;
  box: DOMRect;
  parent: Element | null;
  /** The card it is in. */
  card: HTMLElement | null;
  /** Where a card stands on the page, whatever moves it now. */
  top?: number;
};

export type Mark = {
  element: Element;
  box: DOMRect;
  /** Where the highlight was seen, which may still be on its way there. */
  shown: DOMRect;
};

/** Where everything stood at one moment. */
export type Picture = {
  seen: Map<Element, Seen>;
  /** The highlight of a list of links or months, by the list. */
  marks: Map<Element, Mark>;
  page: { id: string; order: number; depth: number } | null;
  /** What the page shows below its header, to let it go when another page comes. */
  content: Seen[];
  /** The page of a phone with its header, which goes as one. */
  whole: (Seen & { headerTop: number; title: string }) | null;
  /** The highlight in the sidebar when the press began. Another page lies above or below it. */
  start: DOMRect | null;
  scrolled: number;
  /** Its parts have moved already. Only another page is still to come. */
  isSpent?: boolean;
};

export const isInSight = ({ top, bottom, width }: DOMRect): boolean =>
  bottom > 0 && top < window.innerHeight && width > 0;

export const pageLists = '[data-marks="pages"]';

export const readPageId = (): string | undefined =>
  document.querySelector<HTMLElement>('[data-moves="page"]')?.dataset.page;

function shownBox(mark: Element, box: DOMRect): DOMRect {
  if (!mark.getAnimations?.({ subtree: true }).length) return box;
  const { e: x, f: y } = new DOMMatrix(
    getComputedStyle(mark, '::before').transform,
  );
  return new DOMRect(box.left + x, box.top + y, box.width, box.height);
}

/** The highlights of all lists that `lists` matches. */
export function readMarks(lists = '[data-marks]'): Picture['marks'] {
  const marks: Picture['marks'] = new Map();
  for (const element of document.querySelectorAll('[data-mark]')) {
    const list = element.closest(lists);
    if (!list) continue;
    const box = element.getBoundingClientRect();
    marks.set(list, { element, box, shown: shownBox(element, box) });
  }
  return marks;
}

function readPage(): Picture['page'] {
  const page = document.querySelector<HTMLElement>('[data-moves="page"]');
  return (
    page && {
      id: page.dataset.page ?? '',
      order: Number(page.dataset.order),
      depth: Number(page.dataset.depth),
    }
  );
}

function readWhole(): Picture['whole'] {
  const element = document.querySelector<HTMLElement>(
    '[data-moves="page"] main',
  );
  if (!element) return null;
  const title = element.querySelector('[data-title]');
  return {
    element,
    kind: 'page',
    box: element.getBoundingClientRect(),
    parent: element.parentElement,
    card: null,
    headerTop:
      element.querySelector(':scope > header')?.getBoundingClientRect().top ??
      0,
    title: title ? getComputedStyle(title).transform : 'none',
  };
}

/** With the picture from `before`, another page is not looked at part by part: nothing on it was there. */
export function takePicture(before?: Picture): Picture {
  const page = readPage();
  const seen = new Map<Element, Seen>();
  const isSamePage = !before || before.page?.id === page?.id;
  if (isSamePage) {
    for (const element of document.querySelectorAll<HTMLElement>(
      '[data-moves]:not([data-moves="page"])',
    )) {
      const kind = element.dataset.moves as Kind;
      const box = element.getBoundingClientRect();
      const top = kind === 'block' ? element.offsetTop : undefined;
      seen.set(element, {
        element,
        kind,
        box,
        parent: element.parentElement,
        card:
          element.parentElement?.closest<HTMLElement>('[data-moves="block"]') ??
          null,
        top,
      });
    }
  }
  const marks = readMarks();
  const content = [
    ...document.querySelectorAll<HTMLElement>(
      '[data-moves="page"] main > :not(header)',
    ),
  ].map((element): Seen => ({
    element,
    kind: 'page',
    box: element.getBoundingClientRect(),
    parent: element.parentElement,
    card: null,
  }));
  const start =
    [...marks].find(([list]) => list.matches(pageLists))?.[1].box ?? null;
  const whole = readWhole();
  const scrolled = window.scrollY;
  return { seen, marks, page, content, whole, start, scrolled };
}

/** Where the header of the page ends. */
export function headerEnd(): number {
  const header = document.querySelector('main > header');
  return header?.getBoundingClientRect().bottom ?? 0;
}
