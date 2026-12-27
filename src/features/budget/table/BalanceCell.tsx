import { useTranslation } from 'react-i18next';

import { useCategoryDialogs } from '../shared/budgetDialogs';
import { useBudgetAmounts } from '../shared/useBudgetAmounts';

import {
  type BudgetType,
  type ExpenseCategoryMonth,
  useIsReadOnly,
} from '@/data';
import {
  Amount,
  Menu,
  MenuItem,
  PlainButton,
  useFormat,
} from '@/design-system';

type BalanceCellProps = {
  category: ExpenseCategoryMonth;
  month: string;
  type: BudgetType;
  /** Red says it is over a plan, so without one it stays plain. */
  isPlanned: boolean;
};

/** What is left. Pressing it moves money, or covers what is missing. */
export function BalanceCell({
  category,
  month,
  type,
  isPlanned,
}: BalanceCellProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { formatAmount } = useFormat();
  const { openCover, openTransfer } = useCategoryDialogs();
  const { setCarryover } = useBudgetAmounts(month);
  const { id, name, balance, carryover } = category;

  const amount = (
    <Amount
      value={balance}
      place={`${month}/${category.id}`}
      fraction="hide"
      tone={balance < 0 && !isPlanned ? 'plain' : 'balance'}
    />
  );
  if (isReadOnly) return amount;

  const values = { name, amount: formatAmount(balance, { fraction: 'hide' }) };

  if (type === 'tracking') {
    return (
      <Menu
        label={name}
        align="end"
        trigger={
          <PlainButton label={t('{{name}}, balance {{amount}}', values)}>
            {amount}
          </PlainButton>
        }
      >
        <MenuItem
          isSelected={carryover}
          onPress={() => void setCarryover(category, !carryover)}
        >
          {t('Roll overspending over to next month')}
        </MenuItem>
      </Menu>
    );
  }

  const ref = { month, categoryId: id };
  return (
    <PlainButton
      label={
        balance < 0
          ? t('{{name}}, balance {{amount}}. Cover it', values)
          : t('{{name}}, balance {{amount}}. Move money', values)
      }
      onPress={() => (balance > 0 ? openTransfer(ref) : openCover(ref))}
    >
      {amount}
    </PlainButton>
  );
}
