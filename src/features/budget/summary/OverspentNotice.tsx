import { useTranslation } from 'react-i18next';

import { budgetDialogs, useCategoryDialogs } from '../shared/budgetDialogs';
import { useMoneyMoves } from '../shared/useMoneyMoves';
import { useOpenCategory } from '../shared/useOpenCategory';

import {
  type BudgetMonth,
  type ExpenseCategoryMonth,
  useIsReadOnly,
} from '@/data';
import { Button, Notice, TextLink } from '@/design-system';
import { useCategoryPicture } from '@/features/shared';
import { sum } from '@/lib/money';
import { useDialog } from '@/navigation';

type OverspentNoticeProps = {
  budget: BudgetMonth;
  overspent: readonly ExpenseCategoryMonth[];
};

/** What is overspent. One press covers it when there is money left to budget. */
export function OverspentNotice({ budget, overspent }: OverspentNoticeProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { month } = budget;
  const pictureOf = useCategoryPicture();
  const { open: openCategory } = useOpenCategory();
  const { openCover } = useCategoryDialogs();
  const list = useDialog(budgetDialogs.overspent);
  const { coverAll } = useMoneyMoves(month);

  const total = sum(overspent.map(({ balance }) => balance));
  const only = overspent.length === 1 ? overspent[0] : undefined;
  const isCoverable =
    budget.type === 'envelope' && budget.toBudget + total >= 0;

  const open = () => (only ? openCategory(only.id) : list.open(month));
  const cover = () => {
    if (isCoverable) void coverAll(overspent);
    else if (only) openCover({ month, categoryId: only.id });
    else list.open(month);
  };

  return (
    <Notice
      icon={only ? pictureOf(only.id).icon : undefined}
      amount={total}
      action={
        isReadOnly || budget.type === 'tracking' ? (
          <Button size="small" onPress={open}>
            {t('View')}
          </Button>
        ) : (
          <Button size="small" onPress={cover}>
            {isCoverable && !only ? t('Cover all') : t('Cover')}
          </Button>
        )
      }
    >
      <TextLink look="plain" onPress={open}>
        {only
          ? only.name
          : t('{{count}} overspent', { count: overspent.length })}
      </TextLink>
    </Notice>
  );
}
