/**
 * Fetches the other areas once the first page stands, so that no click waits
 * for them. Skipped for people who asked their browser to save data.
 */
export function preloadAreas(): void {
  const { connection } = navigator as { connection?: { saveData?: boolean } };
  if (connection?.saveData) return;
  const whenIdle = window.requestIdleCallback ?? window.setTimeout;
  window.addEventListener('load', () => {
    whenIdle(() => {
      // Without a connection the area loads when it is opened, and says so if it fails.
      void Promise.allSettled([
        import('@/features/budget'),
        import('@/features/transactions'),
        import('@/features/schedules'),
        import('@/features/rules'),
        import('@/features/payees'),
        import('@/features/tags'),
        import('@/features/reports'),
        import('@/features/settings'),
      ]);
    });
  });
}
