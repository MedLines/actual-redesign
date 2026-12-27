import { traceRules } from '../../rules/runRules';
import type { NewTransaction, RuleTest } from '../../types';
import type { BudgetDocument } from '../document';
import { conditionContext } from '../lookups';

import { newDraft } from './drafts';
import { PayeeNames } from './payeeNames';
import { runningRules } from './runningRules';

/** A payee that does not exist yet stays a name, so nothing is created. */
export function testRules(
  document: BudgetDocument,
  accountId: string,
  transaction: NewTransaction,
): RuleTest {
  const payees = new PayeeNames(document);
  const { payee_name: typedName } = transaction;
  const typed = newDraft(accountId, {
    ...transaction,
    payee: transaction.payee ?? payees.idFor(typedName),
  });
  const { draft, ruleIds } = traceRules(
    typed,
    runningRules(document),
    conditionContext(payees.addAll(document), 'rule'),
  );
  const isKnown = document.payees.some(({ id }) => id === draft.payee);
  const name = draft.payee_name ?? (isKnown ? null : (typedName ?? null));
  return {
    transaction: {
      date: draft.date,
      amount: draft.amount,
      payee: isKnown && !draft.payee_name ? draft.payee : null,
      payee_name: name,
      category: draft.category,
      notes: draft.notes,
      cleared: draft.cleared,
      imported_payee: draft.imported_payee,
      schedule: draft.schedule,
      subtransactions: draft.subtransactions,
    },
    ruleIds,
  };
}
