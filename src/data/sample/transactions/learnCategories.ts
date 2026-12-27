import type { Rule } from '../../types';
import { createId } from '../collections';
import type { BudgetDocument, StoredTransaction } from '../document';

import { addDays } from '@/lib/dates';

const DAYS_TO_LOOK_BACK = 180;
const RECENT_TRANSACTIONS = 5;
const TIMES_TO_LEARN = 3;

/** The category that most of these share, once it was picked often enough. */
function probableCategory(
  transactions: readonly StoredTransaction[],
): string | null {
  const counts = new Map<string, number>();
  for (const { category } of transactions) {
    if (category) counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  const [winner] = [...counts].sort((a, b) => b[1] - a[1]);
  return winner && winner[1] >= TIMES_TO_LEARN ? winner[0] : null;
}

function setsCategoryOf(rule: Rule, payeeId: string): 'one' | 'many' | null {
  const [condition] = rule.conditions;
  const [action] = rule.actions;
  if (
    rule.stage !== null ||
    rule.conditions.length !== 1 ||
    rule.actions.length !== 1 ||
    condition?.field !== 'payee' ||
    action?.op !== 'set' ||
    action.field !== 'category'
  ) {
    return null;
  }
  if (condition.op === 'is' && condition.value === payeeId) return 'one';
  return condition.op === 'oneOf' && condition.value.includes(payeeId)
    ? 'many'
    : null;
}

function teach(
  rules: readonly Rule[],
  payeeId: string,
  category: string,
): readonly Rule[] {
  const action = { op: 'set', field: 'category', value: category } as const;
  if (rules.some(rule => setsCategoryOf(rule, payeeId) === 'one')) {
    return rules.map(rule =>
      setsCategoryOf(rule, payeeId) === 'one'
        ? { ...rule, actions: [action] }
        : rule,
    );
  }
  const isKnown = rules.some(
    rule =>
      setsCategoryOf(rule, payeeId) === 'many' &&
      rule.actions.some(
        known => known.op === 'set' && known.value === category,
      ),
  );
  if (isKnown) return rules;
  const learned: Rule = {
    id: createId(),
    stage: null,
    conditionsOp: 'and',
    conditions: [{ field: 'payee', op: 'is', value: payeeId }],
    actions: [action],
  };
  return [...rules, learned];
}

/**
 * Makes or changes the category rule of a payee when three of its last five
 * transactions agree. Follows updateCategoryRules in Actual's
 * packages/loot-core/src/server/transactions/transaction-rules.ts.
 */
export function learnCategories(
  document: BudgetDocument,
  changedIds: readonly string[],
): BudgetDocument {
  const ids = new Set(changedIds);
  const changed = document.transactions.filter(
    ({ id, category }) => ids.has(id) && category !== null,
  );
  if (changed.length === 0) return document;

  const oldest = changed.reduce(
    (date, transaction) => (transaction.date < date ? transaction.date : date),
    changed[0]?.date ?? '',
  );
  const since = addDays(oldest, -DAYS_TO_LOOK_BACK);
  const closed = new Set(
    document.accounts.filter(account => account.closed).map(({ id }) => id),
  );
  const learners = new Set(
    document.payees
      .filter(payee => payee.learn_categories && !payee.transfer_acct)
      .map(({ id }) => id),
  );

  let { rules } = document;
  for (const payeeId of new Set(changed.map(({ payee }) => payee))) {
    if (!payeeId || !learners.has(payeeId)) continue;
    const recent = document.transactions
      .filter(
        ({ payee, is_parent, account, date }) =>
          payee === payeeId &&
          !is_parent &&
          !closed.has(account) &&
          date >= since,
      )
      .toSorted((a, b) => b.date.localeCompare(a.date))
      .slice(0, RECENT_TRANSACTIONS);
    if (!recent.some(({ id }) => ids.has(id))) continue;
    const category = probableCategory(recent);
    if (category) rules = teach(rules, payeeId, category);
  }
  return rules === document.rules ? document : { ...document, rules };
}
