import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import type { CategoryMonth } from '../shared/budgetMonth';
import { useBudgetAmounts } from '../shared/useBudgetAmounts';

import { FillMenu } from './FillMenu';
import { budgetedIn } from './useEnterMoves';

import { AmountField, theme } from '@/design-system';
import { formatMonth } from '@/lib/months';

type BudgetedCellProps = {
  category: CategoryMonth;
  month: string;
  /** Shows the field as a box, for months beside each other. */
  hasFill: boolean;
  /** Before the field, the note of the category. */
  note?: ReactNode;
};

const cellClass = css({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  width: '100%',
});
/** Clear of the field, also when that shows its outline. */
const noteClass = css({
  display: 'flex',
  marginInline: `-${theme.space[8]} ${theme.space[4]}`,
});
const fieldClass = css({ flex: 1, minWidth: 0 });
const menuClass = css({
  position: 'absolute',
  insetInlineStart: '100%',
  insetBlock: 0,
  display: 'grid',
  placeItems: 'center',
});

/** What a category gets in a month, changed in place. */
export function BudgetedCell({
  category,
  month,
  hasFill,
  note,
}: BudgetedCellProps) {
  const { t } = useTranslation();
  const { setAmount } = useBudgetAmounts(month);
  return (
    <div className={cellClass} {...budgetedIn(month)}>
      {note && <div className={noteClass}>{note}</div>}
      <div className={fieldClass}>
        <AmountField
          // What was typed belongs to this month.
          key={month}
          label={t('Budgeted for {{name}} in {{month}}', {
            name: category.name,
            month: formatMonth(month, 'MMMM'),
          })}
          look="cell"
          fraction="hide"
          hasFill={hasFill}
          value={hasFill ? category.budgeted || null : category.budgeted}
          onChange={() => undefined}
          onCommit={amount => void setAmount(category, amount ?? 0)}
        />
      </div>
      <div className={menuClass}>
        <FillMenu category={category} month={month} />
      </div>
    </div>
  );
}
