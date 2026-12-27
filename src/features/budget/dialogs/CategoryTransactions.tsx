import { useTranslation } from 'react-i18next';

import { categoryQuery } from '../category/categoryQuery';
import type { CategoryMonth } from '../shared/budgetMonth';
import type { CategoryMonthRef } from '../shared/categoryMonth';
import { useAddInMonth } from '../shared/useAddInMonth';

import { useIsReadOnly, useTransactions } from '@/data';
import {
  Amount,
  Button,
  CategoryIcon,
  Dialog,
  Inline,
  Text,
  TextLink,
} from '@/design-system';
import { transactionsPath, useCategoryPicture } from '@/features/shared';
import { TransactionTable } from '@/features/transactions';
import { formatMonth } from '@/lib/months';

type CategoryTransactionsProps = {
  category: CategoryMonth;
  place: CategoryMonthRef;
  isOpen: boolean;
  onClose: () => void;
};

/** The transactions behind an amount, to read and to change. */
export function CategoryTransactions({
  category,
  place,
  isOpen,
  onClose,
}: CategoryTransactionsProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const pictureOf = useCategoryPicture();
  const addTransaction = useAddInMonth();
  const { month, categoryId } = place;
  const query = { ...categoryQuery(place), scope: 'on-budget' as const };
  const { data: found } = useTransactions(query);
  // It opens with its list, so it does not grow while it comes in.
  if (!found) return null;
  const title = t('{{name}} in {{month}}', {
    name: category.name,
    month: formatMonth(month, 'MMMM'),
  });

  return (
    <Dialog
      title={title}
      size="wide"
      isOpen={isOpen}
      onOpenChange={onClose}
      picture={
        <CategoryIcon
          {...pictureOf(categoryId)}
          name={category.name}
          size={32}
        />
      }
    >
      <Inline justify="between">
        <Inline gap={12} align="baseline">
          <Text>
            <Amount
              value={
                category.is_income ? category.received : 0 - category.spent
              }
            />{' '}
            {category.is_income ? t('received') : t('spent')}
          </Text>
          <TextLink size="small" href={transactionsPath(categoryQuery(place))}>
            {t('See all in the account list')}
          </TextLink>
        </Inline>
        {!isReadOnly && (
          <Button icon="plus" onPress={() => addTransaction(place)}>
            {t('Add transaction')}
          </Button>
        )}
      </Inline>
      <TransactionTable label={title} query={query} />
    </Dialog>
  );
}
