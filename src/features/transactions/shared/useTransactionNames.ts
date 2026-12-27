import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import {
  type Account,
  type Category,
  type Payee,
  type Transaction,
  useAccounts,
  useCategoryGroups,
  usePayees,
  useTags,
} from '@/data';
import type { Hue } from '@/design-system';
import { tagHue } from '@/features/shared';

type TransactionPlace = Pick<Transaction, 'account' | 'payee' | 'is_parent'>;

/** What a transaction has in the place of a category. */
export type CategoryKind =
  | 'category'
  | 'split'
  /** Money that stays on the budget, or off it. */
  | 'transfer'
  | 'offBudget';

export type TransactionNames = {
  accountOf: (id: string | null) => Account | undefined;
  payeeOf: (id: string | null) => Payee | undefined;
  categoryOf: (id: string | null) => Category | undefined;
  /** The payee, or what the bank wrote when there is none. */
  payeeName: (
    transaction: Pick<Transaction, 'payee' | 'imported_payee'>,
  ) => string;
  categoryKind: (transaction: TransactionPlace) => CategoryKind;
  hueOfTag: (tag: string) => Hue;
};

const byId = <Item extends { id: string }>(items: readonly Item[] = []) =>
  new Map(items.map(item => [item.id, item]));

/** The names behind the ids of a transaction. Stays the same until one changes. */
export function useTransactionNames(): TransactionNames {
  const { t } = useTranslation();
  const { data: accounts } = useAccounts();
  const { data: payees } = usePayees();
  const { data: groups } = useCategoryGroups();
  const { data: tags } = useTags();

  return useMemo(() => {
    const accountsById = byId(accounts);
    const payeesById = byId(payees);
    const categoriesById = byId(groups?.flatMap(group => group.categories));
    const hues = new Map(tags?.map(tag => [tag.tag, tagHue(tag)]));
    const accountOf = (id: string | null) => accountsById.get(id ?? '');
    const payeeOf = (id: string | null) => payeesById.get(id ?? '');
    return {
      accountOf,
      payeeOf,
      categoryOf: id => categoriesById.get(id ?? ''),
      payeeName: ({ payee, imported_payee: imported }) =>
        payeeOf(payee)?.name ?? imported ?? t('No payee'),
      categoryKind: ({ account, payee, is_parent: isSplit }) => {
        if (isSplit) return 'split';
        const isOffBudget = accountOf(account)?.offbudget ?? false;
        const target = accountOf(payeeOf(payee)?.transfer_acct ?? null);
        if (target && target.offbudget === isOffBudget) return 'transfer';
        return isOffBudget ? 'offBudget' : 'category';
      },
      hueOfTag: tag => hues.get(tag) ?? tagHue({ tag, color: null }),
    };
  }, [t, accounts, payees, groups, tags]);
}
