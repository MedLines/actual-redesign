import type { BudgetSource, DataKind } from '../BudgetSource';
import { BudgetSourceError } from '../BudgetSourceError';
import type { BankSyncStatus, SyncProblemType } from '../types';

import { setBankStatus } from './banks/setBankStatus';
import { createBankSource } from './banks/source';
import { createDocumentSource } from './createDocumentSource';
import { documentKinds, emptyDocument } from './document';
import { DocumentStore } from './DocumentStore';
import { Device, type DeviceSeed } from './files/Device';
import { createFileSource } from './files/source';
import { createPreferenceSource } from './preferences';
import { createServerSource } from './server/source';
import type { SampleStorage } from './storage';
import { sampleImportFile } from './transactions/sampleImportFile';

/** Whether the server answers, or there is none. */
export type ServerAvailability = 'online' | 'offline' | 'none';

/** What is not in the open budget but on the device around it. */
const deviceKinds: ReadonlySet<DataKind> = new Set([
  'device-preferences',
  'files',
  'server',
  'banks',
]);

type LocalBudgetSourceOptions = {
  seed: DeviceSeed;
  storage: SampleStorage;
  /** The real day. A budget of the sample is read on its own. */
  today: string;
  server?: ServerAvailability;
  /** Shows the open budget with this problem. */
  syncProblem?: SyncProblemType;
  /** Shows a linked account of the open budget with this status. */
  bankProblem?: { accountId: string; status: BankSyncStatus };
};

/** Now, on the day the budget is read. In milliseconds since 1970. */
function timeOn(day: string): number {
  const clock = new Date();
  const [hours, minutes] = [clock.getHours(), clock.getMinutes()];
  return new Date(`${day}T00:00`).setHours(hours, minutes);
}

/** A budget source that keeps everything on this device. */
export function createLocalBudgetSource({
  seed,
  storage,
  today,
  server = 'online',
  syncProblem,
  bankProblem,
}: LocalBudgetSourceOptions): BudgetSource {
  const device = new Device(storage, seed, today);
  const store = new DocumentStore(emptyDocument, {
    today,
    onChange: document => device.saveDocument(document),
  });

  const now = () => timeOn(store.today);

  /** One that cannot be read stays closed, and `getCurrentBudget` says so. */
  const openLastFile = () => {
    try {
      if (device.openFile) device.open(device.openFile, store);
      else store.replace(emptyDocument);
    } catch (error) {
      if (!(error instanceof BudgetSourceError)) throw error;
      store.replace(emptyDocument);
    }
  };

  if (server === 'none') device.setServer(null);
  else if (device.server) {
    device.setServer({ ...device.server, isReachable: server === 'online' });
  }
  const file = device.openFile;
  if (file) {
    if (syncProblem) device.updateFile(file, { syncProblem });
    openLastFile();
    const linked = store.document.accounts.find(
      ({ id, account_sync_source }) =>
        id === bankProblem?.accountId && account_sync_source !== null,
    );
    if (linked && bankProblem) {
      setBankStatus(store, linked.id, bankProblem.status);
    }
  }

  storage.subscribe(name => {
    if (device.readChange(name)) openLastFile();
    store.notify(deviceKinds);
  });

  return {
    ...createDocumentSource(store),
    getSampleImportFile: async accountId =>
      sampleImportFile(store.document, accountId, store.today),
    ...createPreferenceSource(store, storage),
    ...createFileSource({ store, device, now }),
    ...createServerSource({ store, device, now }),
    ...createBankSource({ store, storage, now }),

    batchBudgetUpdates: update => store.batch(update),
    today: () => store.today,
    isFromActual: () => false,
    demoServer: () => device.demoServer,
    hasBanks: () =>
      device.openFile !== null && device.isSample(device.openFile),
    subscribe: listener => store.subscribe(listener),
    async resetSample() {
      device.reset();
      openLastFile();
      store.notify(new Set([...documentKinds, ...deviceKinds]));
    },
    getUndoState: async () => store.undoState,
    undo: async () => store.undo(),
    redo: async () => store.redo(),
  };
}
