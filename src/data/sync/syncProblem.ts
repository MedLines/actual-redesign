import type { SyncFix, SyncProblem, SyncProblemType } from '../types';

/**
 * What each problem can be put right with, best first. Follows
 * packages/desktop-client/src/sync-events.ts in Actual.
 */
const fixesByType: Record<SyncProblemType, SyncFix[]> = {
  'out-of-sync': ['repairSync', 'resetSync'],
  'file-old-version': ['resetSync'],
  'file-key-mismatch': ['createEncryptionKey'],
  'file-not-found': ['uploadBudget'],
  'file-needs-upload': ['resetSync'],
  'file-has-reset': ['revertToServer', 'resetSync'],
  'file-has-new-key': ['unlockEncryption', 'revertToServer', 'resetSync'],
  'missing-key': ['unlockEncryption'],
  'encrypt-failure': ['unlockEncryption', 'createEncryptionKey'],
  'invalid-schema': [],
  'apply-failure': [],
  network: ['sync'],
  'token-expired': ['signIn'],
};

export function describeSyncProblem(type: SyncProblemType): SyncProblem {
  return { type, fixes: [...fixesByType[type]] };
}
