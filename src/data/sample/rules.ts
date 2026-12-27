import { BudgetSourceError } from '../BudgetSourceError';
import { matchesConditions } from '../conditions/matchesConditions';
import { applyActions, type RuleDraft } from '../rules/applyActions';
import { rankRules } from '../rules/rankRules';
import { usesPayee } from '../rules/usesPayee';
import type { RuleSource } from '../source/rules';
import type {
  NewRule,
  Rule,
  RuleAction,
  RulePreview,
  TransactionUpdate,
} from '../types';

import { createId, findById, removeById } from './collections';
import type { BudgetDocument, StoredTransaction } from './document';
import type { DocumentStore } from './DocumentStore';
import { conditionContext } from './lookups';
import { settleSchedules } from './schedules/settleSchedules';
import { changeTransactions } from './transactions/changeTransactions';
import { toDraft } from './transactions/drafts';

function requireUsable({ conditions, actions }: NewRule): void {
  if (conditions.length === 0 || actions.length === 0) {
    throw new BudgetSourceError(
      'invalid-value',
      'A rule needs a condition and an action',
    );
  }
}

const comparedFields = [
  'account',
  'date',
  'amount',
  'payee',
  'category',
  'notes',
  'cleared',
  'schedule',
] as const;

function changesIn(before: RuleDraft, after: RuleDraft): TransactionUpdate {
  const changed = comparedFields.filter(
    field => before[field] !== after[field],
  );
  return {
    ...Object.fromEntries(changed.map(field => [field, after[field]])),
    ...(after.payee_name === null ? {} : { payee_name: after.payee_name }),
    ...(after.subtransactions.length === 0
      ? {}
      : { subtransactions: after.subtransactions }),
  };
}

function preview(
  transaction: StoredTransaction,
  actions: readonly RuleAction[],
): RulePreview {
  const before = toDraft(transaction);
  const after = applyActions(before, actions);
  return {
    transactionId: transaction.id,
    changes: changesIn(before, after),
    deletes: after.isDeleted,
  };
}

function matchesByRule(document: BudgetDocument): Map<string, string[]> {
  const context = conditionContext(document, 'rule');
  return new Map(
    document.rules.map(rule => [
      rule.id,
      document.transactions
        .filter(transaction => matchesConditions(transaction, rule, context))
        .map(({ id }) => id),
    ]),
  );
}

function previewRule(document: BudgetDocument, rule: NewRule): RulePreview[] {
  const context = conditionContext(document, 'rule');
  return document.transactions
    .filter(transaction => matchesConditions(transaction, rule, context))
    .toSorted((a, b) => b.date.localeCompare(a.date))
    .map(transaction => preview(transaction, rule.actions));
}

function applyRule(
  document: BudgetDocument,
  { actions }: NewRule,
  transactionIds: readonly string[],
): BudgetDocument {
  const previews = transactionIds.map(id =>
    preview(findById(document.transactions, id), actions),
  );
  return changeTransactions(document, {
    updated: previews
      .filter(({ deletes }) => !deletes)
      .map(({ transactionId, changes }) => ({ ...changes, id: transactionId })),
    deleted: previews
      .filter(({ deletes }) => deletes)
      .map(({ transactionId }) => transactionId),
  });
}

export function createRuleSource(store: DocumentStore): RuleSource {
  const replaceRules = (change: (rules: readonly Rule[]) => Rule[]) =>
    store.update(document => ({ ...document, rules: change(document.rules) }));

  return {
    async getRules() {
      return rankRules(store.document.rules);
    },

    async getPayeeRules(payeeId) {
      return rankRules(store.document.rules).filter(rule =>
        usesPayee(rule, payeeId),
      );
    },

    async createRule(rule) {
      requireUsable(rule);
      const id = createId();
      replaceRules(rules => [...rules, { ...rule, id }]);
      return id;
    },

    async updateRule(rule) {
      requireUsable(rule);
      findById(store.document.rules, rule.id);
      store.update(document =>
        settleSchedules(
          {
            ...document,
            rules: document.rules.map(candidate =>
              candidate.id === rule.id ? rule : candidate,
            ),
          },
          store.today,
        ),
      );
    },

    async deleteRule(id) {
      if (store.document.schedules.some(({ rule }) => rule === id)) {
        throw new BudgetSourceError(
          'rule-in-use',
          'The rule belongs to a schedule',
        );
      }
      replaceRules(rules => removeById(rules, id));
    },

    async getRuleMatches() {
      return matchesByRule(store.document);
    },

    async previewRule(rule) {
      return previewRule(store.document, rule);
    },

    async applyRule(rule, transactionIds) {
      store.update(document =>
        settleSchedules(applyRule(document, rule, transactionIds), store.today),
      );
    },
  };
}
