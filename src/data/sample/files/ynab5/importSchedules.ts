import type { RuleAction } from '../../../types';
import type { BudgetDraft } from '../BudgetDraft';

import type { Flags } from './flags';
import { toCentsFromYnab } from './importTransactions';
import { recurrenceOf } from './recurrence';
import type { Ynab5Budget, Ynab5Part } from './types';

import { groupBy } from '@/lib/collections';

/** Follows importScheduledTransactions in Actual's packages/loot-core/src/server/importers/ynab5.ts. */
export function importSchedules(
  draft: BudgetDraft,
  { scheduled_transactions, scheduled_subtransactions }: Ynab5Budget,
  flags: Flags,
): void {
  const partsByParent = groupBy(
    scheduled_subtransactions.filter(({ deleted }) => !deleted),
    ({ scheduled_transaction_id }) => scheduled_transaction_id,
  );
  const payeeOf = (item: Ynab5Part) =>
    item.transfer_account_id
      ? draft.transferPayeeOf(item.transfer_account_id)
      : draft.idOf(item.payee_id);
  const categoryOf = (item: Ynab5Part) =>
    item.transfer_account_id ? null : draft.idOf(item.category_id);

  const splitActions = (
    part: Ynab5Part,
    splitIndex: number,
    parentPayee: string,
  ): RuleAction[] => {
    const options = { splitIndex };
    const hasOwnPayee = part.transfer_account_id || part.payee_id;
    const payee = hasOwnPayee ? payeeOf(part) : parentPayee;
    const category = categoryOf(part);
    const actions: RuleAction[] = [
      {
        op: 'set-split-amount',
        value: toCentsFromYnab(part.amount),
        options: { splitIndex, method: 'fixed-amount' },
      },
    ];
    if (part.memo) {
      actions.push({ op: 'set', field: 'notes', value: part.memo, options });
    }
    if (payee) {
      actions.push({ op: 'set', field: 'payee', value: payee, options });
    }
    if (category) {
      actions.push({ op: 'set', field: 'category', value: category, options });
    }
    return actions;
  };

  for (const scheduled of scheduled_transactions) {
    if (scheduled.deleted) {
      draft.leaveOut('schedules', 'deleted');
      continue;
    }
    const account = draft.idOf(scheduled.account_id);
    const payee = payeeOf(scheduled);
    if (!account || !payee) {
      draft.leaveOut('schedules', 'incomplete');
      continue;
    }
    const date = recurrenceOf(scheduled);
    if (!date) {
      draft.leaveOut('schedules', 'not-supported');
      continue;
    }
    const parts = partsByParent.get(scheduled.id) ?? [];
    draft.addSchedule(
      {
        name: scheduled.memo,
        account,
        payee,
        amount: toCentsFromYnab(scheduled.amount),
        amountOp: 'is',
        date,
        category: parts.length > 0 ? null : categoryOf(scheduled),
        notes: flags.notesFor(scheduled),
      },
      parts.flatMap((part, index) => splitActions(part, index + 1, payee)),
    );
  }
}
