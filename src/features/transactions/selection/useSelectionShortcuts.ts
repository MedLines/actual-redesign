import {
  type ChangeableField,
  changeableFields,
  fieldKeys,
} from './changeableFields';
import type { BulkActions } from './useBulkActions';
import { mergePair } from './whatFits';

import type { Transaction } from '@/data';
import { useShortcuts } from '@/features/shortcuts';

type SelectionShortcutsOptions = {
  transactions: readonly Transaction[];
  actions: BulkActions;
  onChangeField: (field: ChangeableField) => void;
  onShowOnly: (transactions: readonly Transaction[]) => void;
  onClear: () => void;
};

/** The keys that work while transactions are picked, the same as in Actual. */
export function useSelectionShortcuts({
  transactions,
  actions,
  onChangeField,
  onShowOnly,
  onClear,
}: SelectionShortcutsOptions) {
  const canMerge = mergePair(transactions) !== null;
  useShortcuts(
    {
      ...Object.fromEntries(
        changeableFields.map(field => [
          fieldKeys[field],
          () => onChangeField(field),
        ]),
      ),
      f: () => onShowOnly(transactions),
      u: () => void actions.duplicate(transactions),
      d: () => void actions.remove(transactions),
      l: () => void actions.toggleCleared(transactions),
      s: () => actions.openSchedule(transactions),
      r: () => void actions.makeTransfer(transactions),
      g: canMerge ? () => void actions.merge(transactions) : undefined,
      escape: onClear,
    },
    { isEnabled: transactions.length > 0 },
  );
}
