import { useTranslation } from 'react-i18next';

import { closingAfter } from '../menus/actionTypes';
import { useMonthActions } from '../menus/useMonthActions';
import { budgetDialogs } from '../shared/budgetDialogs';
import { HoldButton } from '../summary/HoldButton';
import { useMonthFacts } from '../summary/useMonthFacts';

import { type BudgetMonth, useIsReadOnly } from '@/data';
import { ActionList, Facts, Sheet } from '@/design-system';
import { formatMonth } from '@/lib/months';
import { useDialog } from '@/navigation';

type MonthSheetProps = {
  budget: BudgetMonth;
  isOpen: boolean;
  onClose: () => void;
};

/** What the month is made of and everything that can be done with it. */
export function MonthSheet({ budget, isOpen, onClose }: MonthSheetProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const facts = useMonthFacts(budget);
  const reorder = useDialog(budgetDialogs.reorder);
  const name = formatMonth(budget.month, 'MMMM');
  const { note, fill, view } = useMonthActions(budget.month);
  return (
    <Sheet title={name} isOpen={isOpen} onOpenChange={onClose}>
      <Facts facts={facts} />
      {!isReadOnly && budget.type === 'envelope' && budget.toBudget > 0 && (
        <HoldButton budget={budget} hasAmount />
      )}
      <ActionList
        label={t('Actions for {{month}}', { month: name })}
        actions={closingAfter(
          [
            ...note,
            ...fill,
            ...view,
            ...(isReadOnly
              ? []
              : [
                  {
                    id: 'reorder',
                    label: t('Reorder groups'),
                    opensDialog: true,
                    onPress: () => reorder.open(),
                  },
                ]),
          ],
          onClose,
        )}
      />
    </Sheet>
  );
}
