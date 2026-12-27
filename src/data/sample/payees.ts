import { BudgetSourceError } from '../BudgetSourceError';
import type { PayeeSource } from '../source/payees';
import type { Rule } from '../types';

import {
  createId,
  findById,
  removeById,
  requireFreeName,
  updateById,
} from './collections';
import type { BudgetDocument } from './document';
import type { DocumentStore } from './DocumentStore';
import { namedPayees } from './lookups';
import { replaceInRules } from './replaceInRules';

import { groupBy } from '@/lib/collections';
import { addDays } from '@/lib/dates';

const DAYS_FOR_COMMON = 12 * 7;
const MOST_COMMON = 10;

function requireOrdinary(document: BudgetDocument, id: string): void {
  if (findById(document.payees, id).transfer_acct !== null) {
    throw new BudgetSourceError(
      'invalid-value',
      'The payee of an account belongs to the account',
    );
  }
}

function mergePayees(
  document: BudgetDocument,
  targetId: string,
  mergeIds: readonly string[],
): BudgetDocument {
  requireOrdinary(document, targetId);
  const replaced = new Set(mergeIds.filter(id => id !== targetId));
  for (const id of replaced) requireOrdinary(document, id);
  return {
    ...document,
    payees: document.payees.filter(({ id }) => !replaced.has(id)),
    transactions: document.transactions.map(transaction =>
      transaction.payee && replaced.has(transaction.payee)
        ? { ...transaction, payee: targetId }
        : transaction,
    ),
    rules: replaceInRules(document.rules, {
      field: 'payee',
      ids: replaced,
      targetId,
    }),
  };
}

/** Whether the rule only turns imported names into the payee. */
function renamesTo(rule: Rule, payeeId: string): boolean {
  const [condition] = rule.conditions;
  const [action] = rule.actions;
  return (
    rule.stage === 'pre' &&
    rule.conditions.length === 1 &&
    rule.actions.length === 1 &&
    condition?.field === 'imported_payee' &&
    condition.op === 'oneOf' &&
    action?.op === 'set' &&
    action.field === 'payee' &&
    action.value === payeeId
  );
}

function learnNames(
  rules: readonly Rule[],
  names: readonly string[],
  payeeId: string,
): Rule[] {
  const existing = rules.find(rule => renamesTo(rule, payeeId));
  const [condition] = existing?.conditions ?? [];
  const known = condition?.op === 'oneOf' ? condition.value : [];
  const rule: Rule = {
    id: existing?.id ?? createId(),
    stage: 'pre',
    conditionsOp: 'and',
    conditions: [
      {
        field: 'imported_payee',
        op: 'oneOf',
        value: [...new Set([...known, ...names])],
      },
    ],
    actions: [{ op: 'set', field: 'payee', value: payeeId }],
  };
  return existing
    ? rules.map(candidate => (candidate === existing ? rule : candidate))
    : [...rules, rule];
}

export function createPayeeSource(store: DocumentStore): PayeeSource {
  return {
    async getPayees() {
      return namedPayees(store.document);
    },

    async getCommonPayees() {
      const { document, today } = store;
      const since = addDays(today, -DAYS_FOR_COMMON);
      const uses = groupBy(
        document.transactions.filter(({ date }) => date > since),
        ({ payee }) => payee,
      );
      const countOf = (id: string) => uses.get(id)?.length ?? 0;
      return namedPayees(document)
        .filter(({ id, transfer_acct }) => !transfer_acct && countOf(id) > 0)
        .sort(
          (a, b) =>
            countOf(b.id) - countOf(a.id) || a.name.localeCompare(b.name),
        )
        .slice(0, MOST_COMMON);
    },

    async createPayee({ name }) {
      const id = createId();
      store.update(document => ({
        ...document,
        payees: [
          ...document.payees,
          {
            id,
            name: requireFreeName(name, document.payees, 'payee'),
            transfer_acct: null,
            favorite: false,
            learn_categories: true,
          },
        ],
      }));
      return id;
    },

    async updatePayee(id, fields) {
      store.update(document => {
        if (fields.name !== undefined) requireOrdinary(document, id);
        const others = document.payees.filter(payee => payee.id !== id);
        const name =
          fields.name === undefined
            ? {}
            : { name: requireFreeName(fields.name, others, 'payee') };
        return {
          ...document,
          payees: updateById(document.payees, id, { ...fields, ...name }),
        };
      });
    },

    async deletePayee(id) {
      store.update(document => {
        requireOrdinary(document, id);
        return {
          ...document,
          payees: removeById(document.payees, id),
          transactions: document.transactions.map(transaction =>
            transaction.payee === id
              ? { ...transaction, payee: null }
              : transaction,
          ),
        };
      });
    },

    async mergePayees(targetId, mergeIds) {
      store.update(document => mergePayees(document, targetId, mergeIds));
    },

    async learnPayeeNames(importedNames, payeeId) {
      const names = importedNames.filter(name => name.trim() !== '');
      if (names.length === 0) return;
      findById(store.document.payees, payeeId);
      store.update(document => ({
        ...document,
        rules: learnNames(document.rules, names, payeeId),
      }));
    },
  };
}
