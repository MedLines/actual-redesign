/** Why syncing stopped, named as Actual names them. */
export type SyncProblemType =
  | 'out-of-sync'
  | 'file-old-version'
  | 'file-key-mismatch'
  | 'file-not-found'
  | 'file-needs-upload'
  | 'file-has-reset'
  | 'file-has-new-key'
  | 'missing-key'
  | 'encrypt-failure'
  | 'invalid-schema'
  | 'apply-failure'
  | 'network'
  | 'token-expired';

/** What puts a sync problem right. Each one is a method of `ServerSource`. */
export type SyncFix =
  | 'repairSync'
  | 'resetSync'
  | 'uploadBudget'
  | 'revertToServer'
  | 'createEncryptionKey'
  | 'unlockEncryption'
  | 'signIn'
  | 'sync';

export type SyncProblem = {
  type: SyncProblemType;
  /** The fix to offer first, then the others. Empty when an update is needed. */
  fixes: SyncFix[];
};

export type SyncStatus =
  /** No server, or a budget that stays on this device. */
  | { state: 'local' }
  | { state: 'syncing'; lastSyncedAt: number | null }
  | { state: 'synced'; lastSyncedAt: number | null }
  | { state: 'offline'; lastSyncedAt: number | null }
  | { state: 'error'; lastSyncedAt: number | null; problem: SyncProblem };

/**
 * `off`: not encrypted. `unlocked`: encrypted, and this device has the key.
 * `locked`: encrypted, and the password is needed first.
 */
export type EncryptionStatus =
  | { state: 'off' }
  | { state: 'unlocked'; keyId: string }
  | { state: 'locked'; keyId: string };

export type AuthMethod = 'password' | 'openid';

export type ServerStatus =
  | { state: 'none' }
  | { state: 'offline'; url: string }
  | {
      state: 'online';
      url: string;
      version: string;
      /** `false` until the server has its first password. */
      hasPassword: boolean;
      /** Whether this device is signed in. */
      signedIn: boolean;
      /** What this server lets people sign in with. None before its password. */
      authMethods: AuthMethod[];
    };

export type AppVersion = {
  current: string;
  /** `null` when it could not be looked up. */
  latest: string | null;
};
