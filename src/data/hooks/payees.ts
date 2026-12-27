import { usesPayee } from '../rules/usesPayee';
import type { Payee, PayeeUsage } from '../types';

import { useSourceQuery } from './BudgetSourceContext';
import type { SourceQuery } from './ReadCache';
import { payeesRead, transactionsRead } from './reads';
import { rulesRead } from './rules';

import { sumBy } from '@/lib/collections';

/** Ordinary payees, and one for each account to transfer to. */
export function usePayees() {
  return useSourceQuery(payeesRead);
}

/** The payees used most lately. */
export function useCommonPayees() {
  return useSourceQuery<Payee[]>({
    key: ['common-payees'],
    kinds: ['payees', 'transactions'],
    read: source => source.getCommonPayees(),
  });
}

export const payeeUsageRead: SourceQuery<Map<string, PayeeUsage>> = {
  key: ['payee-usage'],
  kinds: ['payees', 'transactions', 'rules'],
  read: async (_, reads) => {
    const [payees, transactions, rules] = await Promise.all([
      reads.get(payeesRead),
      reads.get(transactionsRead),
      reads.get(rulesRead),
    ]);
    const counts = sumBy(
      transactions.flatMap(({ payee, subtransactions }) => [
        ...new Set([payee, ...subtransactions.map(part => part.payee)]),
      ]),
      payeeId => payeeId,
      () => 1,
    );
    return new Map(
      payees.map(({ id: payeeId }) => [
        payeeId,
        {
          payeeId,
          transactionCount: counts.get(payeeId) ?? 0,
          ruleCount: rules.filter(rule => usesPayee(rule, payeeId)).length,
        },
      ]),
    );
  },
};

/** How many transactions and rules use each payee, by payee id. */
export function usePayeeUsage() {
  return useSourceQuery(payeeUsageRead);
}
