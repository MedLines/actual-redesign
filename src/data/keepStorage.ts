/**
 * Asks the browser not to clear what this app keeps when it runs out of room.
 * It may refuse, so nothing on a screen can promise that a budget is safe.
 */
export async function keepStorage(): Promise<void> {
  try {
    await navigator.storage.persist();
  } catch {
    // An old browser has no way to ask.
  }
}
