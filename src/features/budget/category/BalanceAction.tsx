import { useTranslation } from 'react-i18next';

import { useCategoryDialogs } from '../shared/budgetDialogs';

import type { ExpenseCategoryMonth } from '@/data';
import { Button } from '@/design-system';

/** Moves money out of the category, or into it when there is none. */
export function BalanceAction({
  category: { id, balance },
  month,
}: {
  category: ExpenseCategoryMonth;
  month: string;
}) {
  const { t } = useTranslation();
  const { openCover, openTransfer } = useCategoryDialogs();
  const ref = { month, categoryId: id };
  if (balance > 0) {
    return <Button onPress={() => openTransfer(ref)}>{t('Move money')}</Button>;
  }
  return (
    <Button
      variant={balance < 0 ? 'main' : undefined}
      onPress={() => openCover(ref)}
    >
      {balance < 0 ? t('Cover') : t('Add money')}
    </Button>
  );
}
