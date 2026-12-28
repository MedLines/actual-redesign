import type { BudgetSource } from '../BudgetSource';
import type { BankSyncStatus, SyncProblemType } from '../types';

import {
  createLocalBudgetSource,
  type ServerAvailability,
} from './createLocalBudgetSource';
import type { BudgetDocument } from './document';
import type { DeviceFile, DeviceSeed } from './files/Device';
import { newBudget } from './newBudget';
import { crowdedBudget } from './seeds/crowdedBudget';
import { emptyBudget } from './seeds/emptyBudget';
import { homeBudget } from './seeds/homeBudget';
import { createBrowserStorage, type SampleStorage } from './storage';

import { fromDate } from '@/lib/dates';

/** The sample is always read on this day, so its numbers stay the same. */
const TODAY = '2026-12-26';
const SERVER = 'https://budget.home.example';
const OPEN_FILE = 'open-budget';
const SYNCED_AT = new Date(`${TODAY}T07:40`).getTime();

/**
 * `home`: a year of an ordinary household. `worst`: long names and huge
 * amounts. `empty`: a budget on its first day.
 */
export type SampleBudget = 'home' | 'worst' | 'empty';

export const sampleBudgets: readonly SampleBudget[] = [
  'home',
  'worst',
  'empty',
];

export type SampleBudgetSourceOptions = {
  budget?: SampleBudget;
  /** The real day unless given. Only budgets that are made here are read on it. */
  today?: string;
  /** The browser's own storage unless given. */
  storage?: SampleStorage;
  /** `online` unless given. `none` stays until a server is set again. */
  server?: ServerAvailability;
  /** Opens the budget with this sync problem, to see how it is shown. */
  syncProblem?: SyncProblemType;
  /** Opens the home budget with this bank status on its credit card. */
  bankProblem?: BankSyncStatus;
};

const budgets: Record<
  SampleBudget,
  { name: string; build: () => BudgetDocument }
> = {
  home: { name: 'Home', build: homeBudget },
  worst: {
    name: 'The Benkirane-Oyelaran household budget',
    build: () => crowdedBudget(TODAY),
  },
  empty: { name: 'My Finances', build: () => emptyBudget(TODAY) },
};

function syncedFile(
  id: string | null,
  name: string,
  fields: Partial<DeviceFile> = {},
): DeviceFile {
  const cloudFileId = `${id ?? 'studio'}-on-server`;
  return {
    id,
    cloudFileId,
    groupId: `${cloudFileId}-group`,
    name,
    encryptKeyId: null,
    hasKey: false,
    owner: null,
    usersWithAccess: [],
    serverUrl: SERVER,
    lastSyncedAt: SYNCED_AT,
    syncProblem: null,
    readOn: TODAY,
    ...fields,
  };
}

function seedFor(budget: SampleBudget): DeviceSeed {
  const { name, build } = budgets[budget];
  const files = [
    syncedFile(OPEN_FILE, name),
    syncedFile('flat', 'Flat 4, shared', {
      encryptKeyId: 'flat-key',
      hasKey: true,
    }),
    syncedFile(null, 'Studio'),
    syncedFile('trial', 'Trying things out', {
      cloudFileId: null,
      groupId: null,
      serverUrl: null,
      lastSyncedAt: null,
    }),
  ];
  return {
    serverUrl: SERVER,
    state: {
      openFileId: OPEN_FILE,
      files,
      server: {
        url: SERVER,
        version: '26.12.0',
        isReachable: true,
        hasPassword: true,
        hasOpenId: true,
        signedIn: true,
      },
    },
    documentOf(id) {
      const file = files.find(
        item => item.id === id || item.cloudFileId === id,
      );
      if (!file) return null;
      return file.id === OPEN_FILE ? build() : newBudget({ today: TODAY });
    },
  };
}

/** Sample budgets that work like real ones and are kept in the browser. */
export function createSampleBudgetSource({
  budget = 'home',
  today = fromDate(new Date()),
  storage = createBrowserStorage(`sample-budget/${budget}`),
  server,
  syncProblem,
  bankProblem,
}: SampleBudgetSourceOptions = {}): BudgetSource {
  return createLocalBudgetSource({
    seed: seedFor(budget),
    storage,
    today,
    server,
    syncProblem,
    bankProblem: bankProblem && {
      accountId: 'credit-card',
      status: bankProblem,
    },
  });
}
