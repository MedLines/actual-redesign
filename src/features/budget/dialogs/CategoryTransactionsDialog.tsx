import { useTranslation } from 'react-i18next';

import { categoryQuery } from '../category/categoryQuery';
import { budgetDialogs } from '../shared/budgetDialogs';
import { findCategory } from '../shared/budgetMonth';
import { fromItemId } from '../shared/categoryMonth';
import { useAddInMonth } from '../shared/useAddInMonth';

import { useBudgetMonth } from '@/data';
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
import { useFormDialog } from '@/navigation';

/** The transactions behind an amount, to read and to change. */
export function CategoryTransactionsDialog() {
  const { t } = useTranslation();
  const pictureOf = useCategoryPicture();
  const { isOpen, itemId, close } = useFormDialog(budgetDialogs.transactions);
  const ref = fromItemId(itemId);
  const { data: budget } = useBudgetMonth(ref?.month ?? '');
  const addTransaction = useAddInMonth();
  if (!ref || !budget) return null;
  const category = findCategory(budget, ref.categoryId);
  if (!category) return null;

  const { month, categoryId } = ref;
  const query = categoryQuery(ref);
  const title = t('{{name}} in {{month}}', {
    name: category.name,
    month: formatMonth(month, 'MMMM'),
  });

  return (
    <Dialog
      title={title}
      size="wide"
      isOpen={isOpen}
      onOpenChange={close}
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
          <TextLink size="small" href={transactionsPath(query)}>
            {t('See all in the account list')}
          </TextLink>
        </Inline>
        <Button icon="plus" onPress={() => addTransaction(ref)}>
          {t('Add transaction')}
        </Button>
      </Inline>
      <TransactionTable
        label={title}
        query={{ ...query, scope: 'on-budget' }}
      />
    </Dialog>
  );
}
