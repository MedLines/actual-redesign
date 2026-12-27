import { useTranslation } from 'react-i18next';

import { budgetDialogs } from '../shared/budgetDialogs';
import { findGroup } from '../shared/budgetMonth';
import { SpendingContent } from '../spending/SpendingContent';
import { SpendingTabs } from '../spending/SpendingTabs';

import { GroupSheet } from './GroupSheet';
import { MonthSheet } from './MonthSheet';
import { ReorderSheet } from './ReorderSheet';

import type { BudgetMonth } from '@/data';
import { Sheet } from '@/design-system';
import { useFormDialog } from '@/navigation';

/** Everything the cards of a phone open. */
export function PhoneSheets({ budget }: { budget: BudgetMonth }) {
  const { t } = useTranslation();
  const month = useFormDialog(budgetDialogs.month);
  const spending = useFormDialog(budgetDialogs.spending);
  const groupDialog = useFormDialog(budgetDialogs.group);
  const reorder = useFormDialog(budgetDialogs.reorder);
  const group = findGroup(budget, groupDialog.itemId ?? '');

  return (
    <>
      <MonthSheet budget={budget} isOpen={month.isOpen} onClose={month.close} />
      <Sheet
        title={t('Spending')}
        isTitleShown={false}
        headerActions={<SpendingTabs />}
        isOpen={spending.isOpen}
        onOpenChange={spending.close}
      >
        <SpendingContent budget={budget} />
      </Sheet>
      {group && (
        <GroupSheet
          group={group}
          month={budget.month}
          isOpen={groupDialog.isOpen}
          onClose={groupDialog.close}
        />
      )}
      <ReorderSheet
        key={reorder.key}
        groupId={reorder.itemId}
        isOpen={reorder.isOpen}
        onClose={reorder.close}
      />
    </>
  );
}
