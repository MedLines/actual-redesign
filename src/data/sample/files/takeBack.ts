import type { SampleStorage } from '../storage';

import type { DeviceFile } from './Device';

export const onDevice = (id: string) => `budget-${id}`;
export const onServer = (cloudFileId: string) => `server-${cloudFileId}`;

/** What a file has that is only on this device. */
export const notOnServer = {
  cloudFileId: null,
  groupId: null,
  encryptKeyId: null,
  hasKey: false,
  serverUrl: null,
  lastSyncedAt: null,
  syncProblem: null,
} satisfies Partial<DeviceFile>;

/**
 * An earlier version put budgets made here on the made-up server, and could
 * leave one there only. It was in this browser all along, so it gets its place
 * back.
 */
export function takeBack(storage: SampleStorage, file: DeviceFile): DeviceFile {
  const { id, cloudFileId } = file;
  if (id !== null || cloudFileId === null) return { ...file, ...notOnServer };
  const left = storage.read(onServer(cloudFileId));
  if (left) {
    storage.write(onDevice(cloudFileId), left);
    storage.remove(onServer(cloudFileId));
  }
  return { ...file, id: cloudFileId, ...notOnServer };
}
