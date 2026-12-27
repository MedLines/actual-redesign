import { useMemo } from 'react';

import { scheduleOf } from '../ruleParts';

import { useRuleMatches, useRules, useTransactions } from '@/data';

/** What a coffee costs, where no rule has run yet. */
const SMALL_PAYMENT = 480;

/** A payment the rules have the most to say about, as something to start from. */
export function useExampleTransaction(): {
  payee: string;
  amount: number;
} {
  const { data: rules } = useRules();
  const { data: matches } = useRuleMatches();
  const { data } = useTransactions();
  return useMemo(() => {
    const counts = new Map<string, number>();
    for (const rule of rules ?? []) {
      if (scheduleOf(rule) !== null) continue;
      for (const id of matches?.get(rule.id) ?? []) {
        counts.set(id, (counts.get(id) ?? 0) + 1);
      }
    }
    let best = { payee: '', amount: SMALL_PAYMENT };
    let bestCount = 0;
    for (const { id, imported_payee, amount } of data?.transactions ?? []) {
      const count = counts.get(id) ?? 0;
      if (imported_payee && amount < 0 && count > bestCount) {
        best = { payee: imported_payee, amount: -amount };
        bestCount = count;
      }
    }
    return best;
  }, [rules, matches, data]);
}
