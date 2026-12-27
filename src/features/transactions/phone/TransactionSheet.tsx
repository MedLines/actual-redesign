import { useTranslation } from 'react-i18next';

import type { RowNames } from '../register/transactionCells';

import { type Transaction, useDates } from '@/data';
import { AmountSummary, type Fact, Facts, Sheet, Stack } from '@/design-system';

type TransactionSheetProps = {
  transaction: Transaction;
  names: RowNames;
  isOpen: boolean;
  onClose: () => void;
};

/** Everything about a transaction that can only be looked at. */
export function TransactionSheet({
  transaction,
  names,
  isOpen,
  onClose,
}: TransactionSheetProps) {
  const { t } = useTranslation();
  const { format } = useDates();
  const { amount, account, category, date, notes, subtransactions } =
    transaction;
  const nameOf = (id: string | null) =>
    names.categoryOf(id)?.name ?? names.missingCategory;
  const kind = names.categoryKind(transaction);

  const facts: Fact[] = [
    { id: 'date', label: t('Date'), value: format(date, 'EEEE, MMMM d, yyyy') },
    {
      id: 'account',
      label: t('Account'),
      value: names.accountOf(account)?.name,
    },
  ];
  if (kind === 'category') {
    facts.push({
      id: 'category',
      label: t('Category'),
      value: nameOf(category),
    });
  }
  if (notes) facts.push({ id: 'notes', label: t('Notes'), value: notes });

  return (
    <Sheet
      title={names.payeeName(transaction)}
      isOpen={isOpen}
      onOpenChange={onClose}
    >
      <Stack gap={16}>
        <AmountSummary
          title={t('Amount')}
          isTitleShown={false}
          value={amount}
        />
        <Facts facts={facts} />
        {subtransactions.length > 0 && (
          <Facts
            facts={subtransactions.map(part => ({
              id: part.id,
              label: [nameOf(part.category), part.notes]
                .filter(Boolean)
                .join(', '),
              value: part.amount,
            }))}
          />
        )}
      </Stack>
    </Sheet>
  );
}
