let region: HTMLElement | null = null;

/** Tells a screen reader about something that has no words of its own on the page, such as a row that moved. */
export function announce(message: string): void {
  if (!region) {
    region = document.createElement('div');
    region.setAttribute('aria-live', 'polite');
    region.style.cssText =
      'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
    document.body.append(region);
  }
  region.textContent = message;
}
