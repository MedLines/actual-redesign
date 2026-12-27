import type {
  AppVersion,
  EncryptionStatus,
  ServerStatus,
  SyncStatus,
} from '../types';

export interface ServerSource {
  sync(): Promise<void>;
  getServerVersion(): Promise<string | null>;

  // Not in @actual-app/api yet

  getSyncStatus(): Promise<SyncStatus>;
  getServerStatus(): Promise<ServerStatus>;
  /** `null` works without a server. */
  setServer(url: string | null): Promise<void>;
  /** Sets the server's first password and signs in. */
  createPassword(password: string): Promise<void>;
  /** Refused with `wrong-password`. */
  signIn(password: string): Promise<void>;
  /**
   * Signs in at the provider the server was set up with, which can take the
   * browser to the provider's page and back. Refused with `not-supported` when
   * `openid` is not in the server's `authMethods`.
   */
  signInWithOpenId(): Promise<void>;
  signOut(): Promise<void>;
  changePassword(password: string): Promise<void>;
  getAppVersion(): Promise<AppVersion>;

  getEncryptionStatus(): Promise<EncryptionStatus>;
  /** Encrypts the budget on the server with a new key. */
  createEncryptionKey(password: string): Promise<void>;
  /** Gets the key of a locked budget. Refused with `wrong-password`. */
  unlockEncryption(password: string): Promise<void>;

  /** Puts the open budget on the server. */
  uploadBudget(): Promise<void>;
  repairSync(): Promise<void>;
  /** Makes this device's budget the one on the server. */
  resetSync(): Promise<void>;
  /** Takes the server's budget and drops what was not synced. */
  revertToServer(): Promise<void>;
}
