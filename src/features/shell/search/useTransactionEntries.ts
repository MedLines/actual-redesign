import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import type { SearchEntry } from './searchTypes';
import { useEntryAmount } from './useEntryAmount';

import { useDates, usePayees, useTransactions } from '@/data';
import { useCategoryPicture } from '@/features/shared';
import { paths } from '@/navigation';

const SHOWN = 4;
/** Keeps the date and the amount apart. */
const WIDE_SPACE = '\u2003';

/** The newest transactions with the text, and a way to see all of them. */
export function useTransactionEntries(search: string): SearchEntry[] {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { format } = useDates();
  const { data: payees = [] } = usePayees();
  const { data: list } = useTransactions({ search });
  const pictureOf = useCategoryPicture();
  const amount = useEntryAmount();
  if (!search || !list) return [];

  const nameOf = (payeeId: string | null, notes: string | null) =>
    payees.find(({ id }) => id === payeeId)?.name ?? (notes || t('No payee'));
  const found = list.transactions
    .slice(0, SHOWN)
    .map(({ id, account, payee, notes, category, date, amount: sum }) => ({
      id: `transaction-${id}`,
      label: nameOf(payee, notes),
      detail: [format(date, 'MMM d'), amount(sum)]
        .filter(Boolean)
        .join(WIDE_SPACE),
      ...pictureOf(category),
      open: () => void navigate(paths.transaction(account, id)),
    }));
  if (list.transactions.length <= SHOWN) return found;
  const query = new URLSearchParams({ search });
  return [
    ...found,
    {
      id: 'all-transactions',
      label: t('See all {{count}} transactions', {
        count: list.transactions.length,
      }),
      icon: 'search',
      open: () => void navigate(`${paths.allTransactions()}?${query}`),
    },
  ];
}
