import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import {
  columnsOfView,
  type RegisterColumnId,
  type SavedColumn,
} from './registerColumns';

import {
  useBatch,
  useIsReadOnly,
  usePreferenceActions,
  usePreferences,
} from '@/data';
import type { TableColumn } from '@/design-system';

type RegisterColumnsOptions = {
  /** The name of the list in the preferences: an account, or `all-accounts`. */
  viewId: string;
  /** Leaves out what says the same in every row, or cannot be known here. */
  without?: readonly RegisterColumnId[];
  /** Puts a box in front of every row. */
  hasSelection?: boolean;
};

const looks = {
  date: { width: 'date', isSortable: true },
  account: { width: 'label', isSortable: true },
  payee: { width: 'text', isSortable: true },
  notes: { width: 'wide', isSortable: true },
  group: { width: 'label' },
  category: { width: 'text', isSortable: true },
  payment: { width: 'short', align: 'end', isSortable: true },
  deposit: { width: 'short', align: 'end', isSortable: true },
  balance: { width: 'amount', align: 'end' },
  cleared: { width: 'mark' },
} as const satisfies Record<
  RegisterColumnId,
  Pick<TableColumn, 'width' | 'align' | 'isSortable'>
>;

const isColumnsPreference = (
  id: string,
): id is `transaction-table-columns-${string}` =>
  id.startsWith('transaction-table-columns-');

const nothing: readonly RegisterColumnId[] = [];

export function useRegisterColumns({
  viewId,
  without = nothing,
  hasSelection = false,
}: RegisterColumnsOptions) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { data: preferences } = usePreferences();
  const { setPreference } = usePreferenceActions();
  const { batchBudgetUpdates } = useBatch();

  const names = useMemo<Record<RegisterColumnId, string>>(
    () => ({
      date: t('Date'),
      account: t('Account'),
      payee: t('Payee'),
      notes: t('Notes'),
      group: t('Category group'),
      category: t('Category'),
      payment: t('Payment'),
      deposit: t('Deposit'),
      balance: t('Balance'),
      cleared: t('Cleared'),
    }),
    [t],
  );
  const saved = useMemo(
    () => columnsOfView(viewId, preferences ?? {}),
    [viewId, preferences],
  );
  const columns = useMemo<TableColumn[]>(
    () => [
      ...(hasSelection
        ? [{ id: 'check', label: '', width: 'check' } as const]
        : []),
      ...saved
        .filter(({ id, hidden }) => !hidden && !without.includes(id))
        .map(({ id }) => ({
          id,
          // The marks explain themselves.
          label: id === 'cleared' ? '' : names[id],
          ...looks[id],
        })),
    ],
    [saved, without, hasSelection, names],
  );

  const save = (next: readonly SavedColumn[]) =>
    setPreference(`transaction-table-columns-${viewId}`, JSON.stringify(next));

  return {
    columns,
    /** Every column this list can have. */
    choices: saved
      .filter(({ id }) => !without.includes(id))
      .map(({ id, hidden }) => ({
        id,
        label: names[id],
        isShown: !hidden,
        isRequired: id === 'date',
      })),
    choose: (choices: readonly { id: string; isShown: boolean }[]) => {
      const order = choices.map(({ id }) => id);
      const isShown = new Map(
        choices.map(choice => [choice.id, choice.isShown]),
      );
      const listed = saved
        .filter(({ id }) => isShown.has(id))
        .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
        .map(({ id }) => ({ id, hidden: !isShown.get(id) }));
      return save([...listed, ...saved.filter(({ id }) => !isShown.has(id))]);
    },
    toggle: (columnId: RegisterColumnId) =>
      save(
        saved.map(column =>
          column.id === columnId
            ? { ...column, hidden: !column.hidden }
            : column,
        ),
      ),
    /** Every list then shows these, also the ones that had columns of their own. */
    useInEveryList: () => {
      const setAll = async () => {
        await setPreference('transaction-table-columns', JSON.stringify(saved));
        const own = Object.keys(preferences ?? {}).filter(isColumnsPreference);
        for (const id of own) await setPreference(id, '');
      };
      // One step for Undo, which a budget to look at does not have.
      return isReadOnly ? setAll() : batchBudgetUpdates(setAll);
    },
    reset: () => setPreference(`transaction-table-columns-${viewId}`, ''),
  };
}
