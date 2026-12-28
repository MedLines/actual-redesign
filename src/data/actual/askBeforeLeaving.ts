function ask(event: BeforeUnloadEvent): void {
  event.preventDefault();
}

/** Has the browser ask first when someone closes the page before a change is saved. */
export function askBeforeLeaving(isNeeded: boolean): void {
  // The tests of Actual's own code run without a window.
  if (typeof window === 'undefined') return;
  if (isNeeded) window.addEventListener('beforeunload', ask);
  else window.removeEventListener('beforeunload', ask);
}
