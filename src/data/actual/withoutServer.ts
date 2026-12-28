import type { BudgetSource } from '../BudgetSource';

/** What a budget from Actual answers here, as its server stays with Actual. */
export const withoutServer = {
  getBackups: async () => [],
  getServerVersion: async () => null,
  getServerStatus: async () => ({ state: 'none' }),
  getSyncStatus: async () => ({ state: 'local' }),
  getEncryptionStatus: async () => ({ state: 'off' }),
  getBankProviders: async () => [],
  isFromActual: () => true,
  hasBanks: () => false,
} satisfies Partial<BudgetSource>;
