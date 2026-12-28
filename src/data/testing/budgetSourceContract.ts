import { describe } from 'vitest';

import { describeAccounts, describeNames } from './contract/accountsAndNames';
import {
  describeEnvelopeBudget,
  describeTrackingBudget,
} from './contract/budget';
import { describeHistory } from './contract/history';
import { describeImporting } from './contract/importing';
import { describeRules } from './contract/rules';
import { describeSchedules, type ScheduleOptions } from './contract/schedules';
import type { OpenEmptyBudget } from './contract/testBudget';
import { describeTransactions } from './contract/transactions';

/**
 * What every `BudgetSource` has to do, tested through its own methods. Call it
 * in the test file of a new source with how to open an empty budget there.
 */
export function describeBudgetSource(
  name: string,
  openEmptyBudget: OpenEmptyBudget,
  options?: ScheduleOptions,
): void {
  describe(`${name} as a budget source`, () => {
    describeEnvelopeBudget(openEmptyBudget);
    describeTrackingBudget(openEmptyBudget);
    describeTransactions(openEmptyBudget);
    describeImporting(openEmptyBudget);
    describeRules(openEmptyBudget);
    describeSchedules(openEmptyBudget, options);
    describeAccounts(openEmptyBudget);
    describeNames(openEmptyBudget);
    describeHistory(openEmptyBudget);
  });
}
