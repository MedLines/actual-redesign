import type { BankSyncStatus, BudgetSource, SyncProblemType } from '@/data';
import { withActualBudgets } from '@/data/actual';
import { createSampleBudgetSource, sampleBudgets } from '@/data/sample';

const servers = ['online', 'offline', 'none'] as const;
const syncProblems: readonly SyncProblemType[] = [
  'out-of-sync',
  'file-old-version',
  'file-key-mismatch',
  'file-not-found',
  'file-needs-upload',
  'file-has-reset',
  'file-has-new-key',
  'missing-key',
  'encrypt-failure',
  'invalid-schema',
  'apply-failure',
  'network',
  'token-expired',
];

const bankProblems: readonly BankSyncStatus[] = [
  'attention-required',
  'reauth-required',
  'rate-limit-exceeded',
  'timed-out',
  'server-down',
  'account-missing',
  'not-configured',
  'failed',
];

/**
 * The one place that decides where budgets come from: the sample, and the
 * budgets that someone exported from Actual and opened here. In the address,
 * `?data=worst` opens another sample budget, `?server=offline` or `none`
 * changes its server, and `?sync=out-of-sync` gives it a sync
 * problem. `?bank=timed-out` does that to the bank of the credit card.
 */
export function openBudgetSource(search: string): BudgetSource {
  const params = new URLSearchParams(search);
  const pick = <Value extends string>(name: string, values: readonly Value[]) =>
    values.find(value => value === params.get(name));
  const sample = createSampleBudgetSource({
    budget: pick('data', sampleBudgets) ?? 'home',
    server: pick('server', servers),
    syncProblem: pick('sync', syncProblems),
    bankProblem: pick('bank', bankProblems),
  });
  return withActualBudgets(sample);
}
