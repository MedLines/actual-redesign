const holding = new WeakMap<HTMLElement, number>();

/**
 * While something in it moves or it grows, a pop-up can be too small for its
 * content for a moment. That is no reason for a scrollbar, unless it needs one
 * when it is done. Call it before the movement starts.
 */
export function withoutScrollbar(
  dialog: HTMLElement,
  movement: () => Animation | undefined,
): void {
  const isHeld = holding.has(dialog);
  const needsScroll = dialog.scrollHeight > dialog.clientHeight + 1;
  const running = movement();
  if (!running || (needsScroll && !isHeld)) return;
  holding.set(dialog, (holding.get(dialog) ?? 0) + 1);
  dialog.style.overflowY = 'hidden';
  let isOver = false;
  const letGo = () => {
    // One that has finished can still be cancelled later.
    if (isOver) return;
    isOver = true;
    const left = (holding.get(dialog) ?? 1) - 1;
    if (left > 0) {
      holding.set(dialog, left);
      return;
    }
    holding.delete(dialog);
    dialog.style.overflowY = '';
  };
  running.addEventListener('finish', letGo);
  running.addEventListener('cancel', letGo);
}
