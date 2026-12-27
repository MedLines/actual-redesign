/**
 * What a part can say about itself with `data-moves`:
 * - `page`: the content of the window, with `data-page`, `data-order` and `data-depth`
 * - `place`: what a switch changes, with `data-order`
 * - `side`: the column beside the cards
 * - `block` and `row`: a card, and a line in it
 * - `cell`: a column of a line, with `data-side="end"` when it ends at the same edge
 */
export type Kind = 'page' | 'place' | 'side' | 'block' | 'row' | 'cell';

export type Seen = {
  element: HTMLElement;
  kind: Kind;
  box: DOMRect;
  parent: Element | null;
};

/** Where everything stood at one moment. */
export type Picture = {
  seen: Map<Element, Seen>;
  /** The highlight of a list of links or months, by the list. */
  marks: Map<Element, DOMRect>;
  page: { id: string; order: number; depth: number } | null;
  scrolled: number;
};

export const isInSight = ({ top, bottom, width }: DOMRect): boolean =>
  bottom > 0 && top < window.innerHeight && width > 0;

export function takePicture(): Picture {
  const seen = new Map<Element, Seen>();
  let page: Picture['page'] = null;
  for (const element of document.querySelectorAll<HTMLElement>(
    '[data-moves]',
  )) {
    const kind = element.dataset.moves as Kind;
    if (kind === 'page') {
      page = {
        id: element.dataset.page ?? '',
        order: Number(element.dataset.order),
        depth: Number(element.dataset.depth),
      };
      continue;
    }
    const box = element.getBoundingClientRect();
    seen.set(element, { element, kind, box, parent: element.parentElement });
  }
  const marks = new Map<Element, DOMRect>();
  for (const mark of document.querySelectorAll('[data-mark]')) {
    const list = mark.closest('[data-marks]');
    if (list) marks.set(list, mark.getBoundingClientRect());
  }
  return { seen, marks, page, scrolled: window.scrollY };
}

/** Where the header of the page ends. */
export function headerEnd(): number {
  const header = document.querySelector('main > header');
  return header?.getBoundingClientRect().bottom ?? 0;
}
