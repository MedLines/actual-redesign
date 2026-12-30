/** Ends typing in a field, which saves what was typed. A finger that closes a sheet presses nothing that would do so. */
export function leaveField(): void {
  const field = document.activeElement;
  if (field instanceof HTMLElement && field.matches('input, textarea'))
    field.blur();
}
