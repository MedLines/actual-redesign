import { BudgetSourceError } from '../../BudgetSourceError';
import type { Backup, BudgetFile, SyncProblemType } from '../../types';
import { withoutBanks } from '../banks/withoutBanks';
import type { BudgetDocument } from '../document';
import type { DocumentStore } from '../DocumentStore';
import { settleSchedules } from '../schedules/settleSchedules';
import type { SampleStorage } from '../storage';

import { readStoredDocument, writeStoredDocument } from './storedDocument';

export type DeviceFile = Omit<BudgetFile, 'state' | 'isSample'> & {
  /** The server the file was put on. */
  serverUrl: string | null;
  lastSyncedAt: number | null;
  syncProblem: SyncProblemType | null;
  /** The day the budget is always read on. Missing for the real one. */
  readOn?: string;
};

type DeviceServer = {
  url: string;
  version: string;
  isReachable: boolean;
  hasPassword: boolean;
  hasOpenId: boolean;
  signedIn: boolean;
};

type DeviceState = {
  openFileId: string | null;
  files: DeviceFile[];
  server: DeviceServer | null;
};

export type DeviceSeed = {
  state: DeviceState;
  /** The only server there is, and it is made up. */
  serverUrl: string;
  /**
   * What a file of the seed holds until it is changed, by id or by id on the
   * server. `null` for any other file.
   */
  documentOf: (id: string) => BudgetDocument | null;
};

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

const STATE = 'device-state';
const onDevice = (id: string) => `budget-${id}`;
const onServer = (cloudFileId: string) => `server-${cloudFileId}`;
export const backupList = (id: string) => `backups-${id}`;
export const backupContents = (backupId: string) => `backup-${backupId}`;

/**
 * The budget files on this device and on a pretend server. The server's copy is
 * only kept apart when it differs from the one on the device.
 */
export class Device {
  readonly storage: SampleStorage;
  readonly #seed: DeviceSeed;
  readonly #today: string;
  #state: DeviceState;

  /** `today` is the real day. */
  constructor(storage: SampleStorage, seed: DeviceSeed, today: string) {
    this.storage = storage;
    this.#seed = seed;
    this.#today = today;
    this.#state = this.#readState();
  }

  /** Goes back to how the sample was. Budgets that someone made here stay. */
  reset(): void {
    const own = this.files.filter(file => !this.isSample(file));
    const kept = new Set(
      own.flatMap(({ id }) => {
        if (!id) return [];
        const backups = this.storage.read<Backup[]>(backupList(id)) ?? [];
        return [
          onDevice(id),
          backupList(id),
          ...backups.map(backup => backupContents(backup.id)),
        ];
      }),
    );
    this.storage.clear(name => kept.has(name));
    const { state } = this.#seed;
    this.#state = state;
    if (own.length > 0) {
      this.#save({ ...state, files: [...state.files, ...own] });
    }
  }

  /** A copy of the sample is not one. It belongs to who made it. */
  isSample(file: DeviceFile): boolean {
    return this.#seedFileOf(file) !== undefined;
  }

  get demoServer(): string {
    return this.#seed.serverUrl;
  }

  /** The real day, on which a budget that someone made here is read. */
  get today(): string {
    return this.#today;
  }

  get server(): DeviceServer | null {
    return this.#state.server;
  }

  get files(): readonly DeviceFile[] {
    return this.#state.files;
  }

  get openFile(): DeviceFile | null {
    const { openFileId, files } = this.#state;
    return (openFileId && files.find(({ id }) => id === openFileId)) || null;
  }

  requireOpenFile(): DeviceFile & { id: string } {
    const file = this.openFile;
    if (!file?.id) {
      throw new BudgetSourceError('no-budget-open', 'No budget is open');
    }
    return { ...file, id: file.id };
  }

  requireServer(): DeviceServer {
    const { server } = this.#state;
    if (!server?.isReachable) {
      throw new BudgetSourceError(
        'server-unreachable',
        'The server does not answer',
      );
    }
    return server;
  }

  setServer(server: DeviceServer | null): void {
    this.#save({ ...this.#state, server });
  }

  setOpenFile(openFileId: string | null): void {
    this.#save({ ...this.#state, openFileId });
  }

  addFile(file: DeviceFile, document: BudgetDocument): void {
    this.#save({ ...this.#state, files: [...this.#state.files, file] });
    if (file.id) writeStoredDocument(this.storage, onDevice(file.id), document);
  }

  updateFile(file: DeviceFile, fields: Partial<DeviceFile>): DeviceFile {
    const updated = { ...file, ...fields };
    const isSame = (other: DeviceFile) =>
      file.id ? other.id === file.id : other.cloudFileId === file.cloudFileId;
    this.#save({
      ...this.#state,
      files: this.#state.files.map(other => (isSame(other) ? updated : other)),
    });
    return updated;
  }

  removeFile({
    id,
    cloudFileId,
  }: Pick<BudgetFile, 'id' | 'cloudFileId'>): void {
    this.#save({
      ...this.#state,
      files: this.#state.files.filter(
        file => file.id !== id || file.cloudFileId !== cloudFileId,
      ),
    });
    if (id) this.storage.remove(onDevice(id));
    if (cloudFileId) this.storage.remove(onServer(cloudFileId));
  }

  /** Refused with `not-found` when the budget never fitted in the storage. */
  readDocument(id: string): BudgetDocument {
    const stored = readStoredDocument(this.storage, onDevice(id));
    if (stored) return stored;
    // Kept at once, so that ids are the same the next time.
    const document = this.#seedOf(id);
    writeStoredDocument(this.storage, onDevice(id), document);
    return document;
  }

  /** Takes a file off the device and leaves it on the server. */
  leaveOnServer(file: DeviceFile): void {
    if (!file.id || !file.cloudFileId) return;
    writeStoredDocument(
      this.storage,
      onServer(file.cloudFileId),
      this.readServerCopy(file),
    );
    this.storage.remove(onDevice(file.id));
    this.updateFile(file, { id: null, syncProblem: null });
  }

  /** Keeps a change, and the server's copy as it was when it cannot follow. */
  saveDocument(document: BudgetDocument): void {
    const file = this.openFile;
    if (!file?.id) return;
    if (file.cloudFileId && !this.canSync(file)) {
      const copy = onServer(file.cloudFileId);
      if (!this.storage.read(copy)) {
        writeStoredDocument(this.storage, copy, this.readDocument(file.id));
      }
    }
    writeStoredDocument(this.storage, onDevice(file.id), document);
  }

  readServerCopy({ id, cloudFileId }: DeviceFile): BudgetDocument {
    const copy =
      cloudFileId && readStoredDocument(this.storage, onServer(cloudFileId));
    if (copy) return copy;
    return id ? this.readDocument(id) : this.#seedOf(cloudFileId ?? '');
  }

  /** The server now has what the device has. */
  matchServerCopy(file: DeviceFile, syncedAt: number): void {
    if (file.cloudFileId) this.storage.remove(onServer(file.cloudFileId));
    this.updateFile(file, { lastSyncedAt: syncedAt, syncProblem: null });
  }

  canSync({ cloudFileId, serverUrl, syncProblem }: DeviceFile): boolean {
    const { server } = this.#state;
    return (
      cloudFileId !== null &&
      syncProblem === null &&
      server !== null &&
      server.isReachable &&
      server.signedIn &&
      server.url === serverUrl
    );
  }

  /** Shows a file in the store and remembers that it is open. */
  open(file: DeviceFile, store: DocumentStore): void {
    if (!file.id) return;
    const document = this.readDocument(file.id);
    this.setOpenFile(file.id);
    const today = file.readOn ?? this.#today;
    // Schedules may have come due since the budget was last open.
    const settled = settleSchedules(document, today);
    // A copy of the sample came with its banks, and they are made up.
    store.replace(this.isSample(file) ? settled : withoutBanks(settled), today);
  }

  /**
   * Takes over a value that another tab wrote. Says whether the open budget is
   * another one now, or has other contents.
   */
  readChange(name: string): boolean {
    const before = this.#state.openFileId;
    if (name === STATE) this.#state = this.#readState();
    const { openFileId } = this.#state;
    return (
      openFileId !== before ||
      (openFileId !== null && name === onDevice(openFileId))
    );
  }

  #readState(): DeviceState {
    const stored = this.storage.read<DeviceState>(STATE);
    if (!stored) return this.#seed.state;
    const { server } = stored;
    // An earlier version kept the address someone typed, and put budgets made here on the made-up server.
    return {
      ...stored,
      files: stored.files.map(file => {
        const seedFile = this.#seedFileOf(file);
        return seedFile
          ? { ...file, readOn: seedFile.readOn }
          : { ...file, ...notOnServer };
      }),
      server: server && { ...server, url: this.#seed.serverUrl },
    };
  }

  /** The file of the sample that this one was. A budget made here was none. */
  #seedFileOf({ id, cloudFileId }: DeviceFile): DeviceFile | undefined {
    return this.#seed.state.files.find(
      file =>
        (id !== null && file.id === id) ||
        (cloudFileId !== null && file.cloudFileId === cloudFileId),
    );
  }

  #seedOf(id: string): BudgetDocument {
    const document = this.#seed.documentOf(id);
    if (!document) {
      throw new BudgetSourceError('not-found', `Nothing is stored for ${id}`);
    }
    return document;
  }

  #save(state: DeviceState): void {
    this.#state = state;
    this.storage.write(STATE, state);
  }
}
