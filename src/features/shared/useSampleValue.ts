import { useDemoServer } from '@/data';

/**
 * What a password or a key holds when the server is made up. The field is locked
 * then, so nobody can give away a real one. `null` with a real server.
 */
export function useSampleValue(kind: 'password' | 'key'): string | null {
  return useDemoServer() === null ? null : `sample-${kind}`;
}
