import { useCallback } from 'react';

import type { TypedFields } from './fillByRules';
import { type TransactionDraft, toNewTransaction } from './transactionDraft';

import {
  type NewTransaction,
  usePayeeActions,
  usePayees,
  useTransactionActions,
  useTransactions,
} from '@/data';

/**
 * What the rules make of a transaction that is typed, or else the category its
 * payee had the last time. A payee that a rule names is made at once, as when
 * a person types a new name. `null` without an account, which rules need.
 */
export function useRuleResult(): (
  draft: TransactionDraft,
  typed: TypedFields,
) => Promise<NewTransaction | null> {
  const { runRules } = useTransactionActions();
  const { createPayee } = usePayeeActions();
  const { data: payees } = usePayees();
  const { data } = useTransactions();
  return useCallback(
    async (draft, typed) => {
      if (draft.accountId === null) return null;
      const result = await runRules(draft.accountId, toNewTransaction(draft));
      const name = result.payee_name?.trim();
      const payeeNamed = async (text: string) => {
        const known = payees?.find(
          payee => payee.name.toLowerCase() === text.toLowerCase(),
        );
        return known?.id ?? (await createPayee({ name: text }));
      };
      const isOpen = draft.payeeId === null && !typed.has('payeeId');
      const byRules = isOpen && name ? await payeeNamed(name) : result.payee;
      const payee = draft.payeeId ?? byRules;
      const latest = data?.transactions.find(
        transaction =>
          payee && transaction.payee === payee && transaction.category !== null,
      );
      return {
        ...result,
        payee,
        category: result.category ?? latest?.category,
      };
    },
    [runRules, createPayee, payees, data],
  );
}
