import type { BudgetSource, DataKind } from '../BudgetSource';
import { BudgetSourceError } from '../BudgetSourceError';
import type { BankSyncStatus, SyncProblemType } from '../types';

import { createAccountSource } from './accounts/source';
import { setBankStatus } from './banks/setBankStatus';
import { createBankSource } from './banks/source';
import { createBudgetMonthSource } from './budget/source';
import { createCategorySource } from './categories';
import { documentKinds, emptyDocument } from './document';
import { DocumentStore } from './DocumentStore';
import { Device, type DeviceSeed } from './files/Device';
import { createFileSource } from './files/source';
import { createPayeeSource } from './payees';
import { createPreferenceSource } from './preferences';
import {
  createCustomReportSource,
  createDashboardSource,
  createFilterSource,
} from './reports/source';
import { createRuleSource } from './rules';
import { createScheduleSource } from './schedules/source';
import { Passwords } from './server/Passwords';
import { createServerSource } from './server/source';
import type { SampleStorage } from './storage';
import { createNoteSource, createTagSource } from './tags';
import { createTransactionSource } from './transactions/source';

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
  today: string;
  /** Milliseconds since 1970. */
  now: () => number;
  server?: ServerAvailability;
  /** Shows the open budget with this problem. */
  syncProblem?: SyncProblemType;
  /** Shows a linked account of the open budget with this status. */
  bankProblem?: { accountId: string; status: BankSyncStatus };
};

/** A budget source that keeps everything on this device. */
export function createLocalBudgetSource({
  seed,
  storage,
  today,
  now,
  server = 'online',
  syncProblem,
  bankProblem,
}: LocalBudgetSourceOptions): BudgetSource {
  const device = new Device(storage, seed);
  const passwords = new Passwords();
  const store = new DocumentStore(emptyDocument, {
    today,
    onChange: document => device.saveDocument(document),
  });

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
    ...createAccountSource(store),
    ...createBudgetMonthSource(store),
    ...createCategorySource(store),
    ...createTransactionSource(store),
    ...createPayeeSource(store),
    ...createTagSource(store),
    ...createNoteSource(store),
    ...createRuleSource(store),
    ...createScheduleSource(store),
    ...createCustomReportSource(store),
    ...createDashboardSource(store),
    ...createFilterSource(store),
    ...createPreferenceSource(store, storage),
    ...createFileSource({
      store,
      device,
      now,
      checkKeyPassword: (keyId, password) => passwords.check(keyId, password),
    }),
    ...createServerSource({ store, device, passwords, now }),
    ...createBankSource({ store, storage, now }),

    batchBudgetUpdates: update => store.batch(update),
    today: () => today,
    subscribe: listener => store.subscribe(listener),
    async resetSample() {
      passwords.forgetAll();
      device.reset();
      openLastFile();
      store.notify(new Set([...documentKinds, ...deviceKinds]));
    },
    getUndoState: async () => store.undoState,
    undo: async () => store.undo(),
    redo: async () => store.redo(),
  };
}
