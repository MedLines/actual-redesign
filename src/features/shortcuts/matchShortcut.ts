/** The keys of an event as they are written in `useShortcuts`, `mod+shift+z`. */
export function shortcutOf(event: KeyboardEvent): string {
  const isLetter = /^[a-z]$/i.test(event.key);
  const parts = [
    event.ctrlKey || event.metaKey ? 'mod' : '',
    event.altKey ? 'alt' : '',
    // The key of `?` already says that Shift was down.
    event.shiftKey && (isLetter || event.key.length > 1) ? 'shift' : '',
    event.key === ' ' ? 'space' : event.key.toLowerCase(),
  ];
  return parts.filter(Boolean).join('+');
}

/** One letter or sign, without Ctrl or Alt. People can switch these off. */
export function isSingleKey(shortcut: string): boolean {
  return shortcut.length === 1;
}

export function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    target.closest(
      'input:not([type=checkbox], [type=radio]), textarea, select, [contenteditable=true]',
    ) !== null
  );
}

/**
 * Whether something lies over the page: a dialog, a menu, a list of options. A
 * toast calls itself an alert dialog too, but it stands in a region of its own.
 */
export function isPageCovered(): boolean {
  const covers = document.querySelectorAll(
    '[role=dialog], [role=alertdialog], [role=menu], [data-trigger] [role=listbox]',
  );
  return [...covers].some(element => !element.closest('[role=region]'));
}
