import { BudgetSourceError } from '../../BudgetSourceError';
import type { FileSource } from '../../source/files';
import type { Backup, BudgetFile, BudgetFileState } from '../../types';
import { createId, requireFreeName } from '../collections';
import { type BudgetDocument, emptyDocument } from '../document';
import type { DocumentStore } from '../DocumentStore';
import { newBudget } from '../newBudget';

import { writeArchive } from './archive';
import type { Device, DeviceFile } from './Device';
import { readBudgetFile } from './readBudgetFile';
import { readStoredDocument, writeStoredDocument } from './storedDocument';

const MOST_BACKUPS = 5;
const backupList = (budgetId: string) => `backups-${budgetId}`;
const backupContents = (backupId: string) => `backup-${backupId}`;

type FileSourceOptions = {
  store: DocumentStore;
  device: Device;
  now: () => number;
  /** Refused with `wrong-password` when the key has another password. */
  checkKeyPassword: (keyId: string, password: string) => void;
};

function stateOf(device: Device, file: DeviceFile): BudgetFileState {
  const { server } = device;
  if (!file.cloudFileId) return 'local';
  if (!file.id) return 'remote';
  if (!server?.isReachable || !server.signedIn) return 'unknown';
  if (server.url !== file.serverUrl) return 'detached';
  return file.syncProblem === 'file-needs-upload' ? 'broken' : 'synced';
}

export function createFileSource({
  store,
  device,
  now,
  checkKeyPassword,
}: FileSourceOptions): FileSource {
  const changed = () => store.notify(new Set(['files', 'server']));
  const findFile = (id: string): DeviceFile => {
    const file = device.files.find(candidate => candidate.id === id);
    if (!file) throw new BudgetSourceError('not-found', `No budget ${id}`);
    return file;
  };
  const toBudgetFile = (file: DeviceFile): BudgetFile => ({
    id: file.id,
    cloudFileId: file.cloudFileId,
    groupId: file.groupId,
    name: file.name,
    encryptKeyId: file.encryptKeyId,
    hasKey: file.hasKey,
    owner: file.owner,
    usersWithAccess: file.usersWithAccess,
    state: stateOf(device, file),
  });
  const freeName = (name: string, id?: string) =>
    requireFreeName(
      name,
      device.files.filter(file => file.id !== id),
      'budget',
    );
  const open = (file: DeviceFile) => {
    device.open(file, store);
    changed();
  };
  const addLocal = (name: string, document: BudgetDocument): DeviceFile => {
    const file: DeviceFile = {
      id: createId(),
      cloudFileId: null,
      groupId: null,
      name,
      encryptKeyId: null,
      hasKey: false,
      owner: null,
      usersWithAccess: [],
      serverUrl: null,
      lastSyncedAt: null,
      syncProblem: null,
    };
    device.addFile(file, document);
    return file;
  };
  const upload = (file: DeviceFile): DeviceFile => {
    const { server } = device;
    if (!server?.isReachable || !server.signedIn) return file;
    return device.updateFile(file, {
      cloudFileId: createId(),
      groupId: createId(),
      serverUrl: server.url,
      lastSyncedAt: now(),
    });
  };
  const readBackups = (budgetId: string) =>
    device.storage.read<Backup[]>(backupList(budgetId)) ?? [];
  const createBackup = () => {
    const { id } = device.requireOpenFile();
    const backup: Backup = { id: createId(), createdAt: now() };
    const backups = [backup, ...readBackups(id)];
    for (const old of backups.splice(MOST_BACKUPS)) {
      device.storage.remove(backupContents(old.id));
    }
    writeStoredDocument(
      device.storage,
      backupContents(backup.id),
      store.document,
    );
    device.storage.write(backupList(id), backups);
  };

  return {
    async getBudgets() {
      const { server } = device;
      const seesServer = server?.isReachable && server.signedIn;
      return device.files
        .filter(({ id, serverUrl }) =>
          Boolean(id || (seesServer && serverUrl === server.url)),
        )
        .map(toBudgetFile);
    },

    async getCurrentBudget() {
      const file = device.openFile;
      if (file && !store.isOpen) {
        throw new BudgetSourceError('not-found', `${file.name} is not stored`);
      }
      return file && toBudgetFile(file);
    },

    async isSaved() {
      return device.storage.isSaved();
    },

    async loadBudget(budgetId) {
      open(findFile(budgetId));
    },

    async downloadBudget(cloudFileId, { password } = {}) {
      device.requireServer();
      const file = device.files.find(
        candidate => candidate.cloudFileId === cloudFileId,
      );
      if (!file) {
        throw new BudgetSourceError('not-found', 'The server has no such file');
      }
      if (file.encryptKeyId && !file.hasKey) {
        if (!password) {
          throw new BudgetSourceError(
            'encryption-locked',
            'This budget needs its password',
          );
        }
        checkKeyPassword(file.encryptKeyId, password);
      }
      const document = device.readServerCopy(file);
      const id = file.id ?? createId();
      device.removeFile(file);
      const downloaded: DeviceFile = {
        ...file,
        id,
        hasKey: file.encryptKeyId !== null,
        lastSyncedAt: now(),
        syncProblem: null,
      };
      device.addFile(downloaded, document);
      open(downloaded);
    },

    async createBudget({ name, localOnly = false, budgetType = 'envelope' }) {
      const file = addLocal(
        freeName(name),
        newBudget({ today: store.today, budgetType }),
      );
      open(localOnly ? file : upload(file));
      return file.id ?? '';
    },

    async closeBudget() {
      device.setOpenFile(null);
      store.replace(emptyDocument);
      changed();
    },

    async renameBudget(id, name) {
      device.updateFile(findFile(id), { name: freeName(name, id) });
      changed();
    },

    async duplicateBudget(id, name) {
      const copy = addLocal(freeName(name), device.readDocument(id));
      changed();
      return copy.id ?? '';
    },

    async deleteBudget({ id, cloudFileId }, from) {
      const file = device.files.find(
        candidate =>
          candidate.id === id && candidate.cloudFileId === cloudFileId,
      );
      if (!file) throw new BudgetSourceError('not-found', 'No such budget');
      if (from !== 'server' && id && device.openFile?.id === id) {
        device.setOpenFile(null);
        store.replace(emptyDocument);
      }
      if (from === 'device' && cloudFileId) device.leaveOnServer(file);
      else if (from === 'server' && id) {
        device.updateFile(file, {
          cloudFileId: null,
          groupId: null,
          encryptKeyId: null,
          hasKey: false,
          serverUrl: null,
          lastSyncedAt: null,
          syncProblem: null,
        });
      } else device.removeFile(file);
      changed();
    },

    async importBudget(input, { type, filename }) {
      const { name, document, counts, leftOut } = await readBudgetFile(input, {
        type,
        filename,
        today: store.today,
      });
      const isTaken = (candidate: string) =>
        device.files.some(file => file.name === candidate);
      let free = name;
      for (let count = 2; isTaken(free); count++) free = `${name} ${count}`;
      const file = addLocal(free, document);
      open(file);
      return { id: file.id ?? '', name: free, counts, leftOut };
    },

    async exportBudget() {
      const { name } = device.requireOpenFile();
      return writeArchive({ name, document: store.document });
    },

    async getBackups(budgetId) {
      return readBackups(budgetId);
    },

    async createBackup() {
      createBackup();
      changed();
    },

    async loadBackup(backupId) {
      const document = readStoredDocument(
        device.storage,
        backupContents(backupId),
      );
      if (!document) throw new BudgetSourceError('not-found', 'No such backup');
      createBackup();
      device.saveDocument(document);
      store.replace(document);
      changed();
    },
  };
}
