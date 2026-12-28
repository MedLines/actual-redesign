import { useDemoServer, useSyncStatus } from '@/data';

/** Whether this browser has the only copy. A made-up server keeps none. */
export function useIsOnlyHere(): boolean {
  const { data: status } = useSyncStatus();
  const isDemo = useDemoServer() !== null;
  return status?.state === 'local' || (isDemo && status?.state === 'synced');
}
