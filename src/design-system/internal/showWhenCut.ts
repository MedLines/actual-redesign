import type { PointerEvent } from 'react';

/** Text that is cut off says all of it when the pointer rests on it. For `onPointerEnter`. */
export function showWhenCut({ currentTarget }: PointerEvent<HTMLElement>) {
  const isCut = currentTarget.scrollWidth > currentTarget.clientWidth;
  currentTarget.title = isCut ? (currentTarget.textContent ?? '') : '';
}
