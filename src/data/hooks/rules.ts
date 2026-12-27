import type {
  NewRule,
  NewTransaction,
  Rule,
  RulePreview,
  RuleTest,
} from '../types';

import { useSourceQuery } from './BudgetSourceContext';
import type { SourceQuery } from './ReadCache';

export const rulesRead: SourceQuery<Rule[]> = {
  key: ['rules'],
  kinds: ['rules', 'schedules'],
  read: source => source.getRules(),
};

/** Every rule, in the order they run. Schedules have one each. */
export function useRules() {
  return useSourceQuery(rulesRead);
}

export function usePayeeRules(payeeId: string) {
  return useSourceQuery<Rule[]>({
    key: ['payee-rules', payeeId],
    kinds: ['rules'],
    read: source => source.getPayeeRules(payeeId),
  });
}

/**
 * The ids of the transactions that meet the conditions of each rule, by the id
 * of the rule. The parts of a split count by themselves.
 */
export function useRuleMatches() {
  return useSourceQuery<Map<string, string[]>>({
    key: ['rule-matches'],
    kinds: ['rules', 'transactions', 'payees', 'categories', 'accounts'],
    read: source => source.getRuleMatches(),
  });
}

/** What the rules make of a transaction, and which of them run. */
export function useRuleTest(accountId: string, transaction: NewTransaction) {
  return useSourceQuery<RuleTest>({
    key: ['rule-test', accountId, transaction],
    kinds: ['rules', 'payees', 'categories', 'accounts'],
    read: source => source.testRules(accountId, transaction),
  });
}

/** What a rule would change, while it is being written. */
export function useRulePreview(rule: NewRule) {
  return useSourceQuery<RulePreview[]>({
    key: ['rule-preview', rule],
    kinds: ['transactions', 'payees', 'categories', 'accounts'],
    read: source => source.previewRule(rule),
  });
}
