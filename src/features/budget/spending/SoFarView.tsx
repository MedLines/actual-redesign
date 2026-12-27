import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { css } from '@emotion/css';

import { useCategoryDialogs } from '../shared/budgetDialogs';
import { findGroup } from '../shared/budgetMonth';

import { SpendingEmpty } from './SpendingEmpty';
import type { SpendingViewProps } from './SpendingViewProps';
import { useProgressRows } from './useProgressRows';
import { useRoomForRows } from './useRoomForRows';

import { AmountSummary, BarList, Text, useFormat } from '@/design-system';
import { transactionsPath } from '@/features/shared';
import { formatMonth, monthEnd, monthStart } from '@/lib/months';

const ROW_HEIGHT = 32;

const roomClass = css({ position: 'relative', flex: 1, minHeight: '206px' });
const fillClass = css({ position: 'absolute', inset: 0, display: 'flex' });

/** How much of the budget is gone, against how much of the month is over. */
export function SoFarView({ spending, budget }: SpendingViewProps) {
  const { t } = useTranslation();
  const { formatAmount } = useFormat();
  const navigate = useNavigate();
  const { openTransactions } = useCategoryDialogs();
  const [roomRef, room] = useRoomForRows(ROW_HEIGHT, 7);
  const rows = useProgressRows({ spending, budget }, room);

  const { month, spent, budgeted, dayCount, daysPassed } = spending;
  const monthName = formatMonth(month, 'MMMM');
  const whole = (amount: number) => formatAmount(amount, { fraction: 'hide' });
  const left = budgeted - spent;
  const daysLeft = dayCount - daysPassed;
  const isUnderway = daysPassed > 0 && daysLeft > 0;
  const isEmpty = spent === 0 && budgeted === 0;

  const detail = () => {
    if (isEmpty) {
      return t('Nothing spent in {{month}} yet', { month: monthName });
    }
    if (budgeted === 0) return t('Nothing is budgeted yet');
    if (left < 0) return t('{{amount}} over budget', { amount: whole(-left) });
    if (!isUnderway) return t('{{amount}} left', { amount: whole(left) });
    return t('{{amount}} left, {{perDay}} a day for {{count}} days', {
      amount: whole(left),
      perDay: whole(left / daysLeft),
      count: daysLeft,
      defaultValue_one: '{{amount}} left, {{perDay}} a day for {{count}} day',
    });
  };

  const open = (id: string) => {
    if (rows.find(row => row.id === id)?.isPart) {
      openTransactions({ month, categoryId: id });
      return;
    }
    void navigate(
      transactionsPath({
        conditions: findGroup(budget, id)
          ? [{ field: 'category_group', op: 'is', value: id }]
          : [],
        start: monthStart(month),
        end: monthEnd(month),
      }),
    );
  };

  return (
    <>
      <AmountSummary
        title={t('Spent in {{month}}', { month: monthName })}
        value={spent}
        aside={
          budgeted > 0 && (
            <Text tone="mid">
              {t('of {{amount}}', { amount: whole(budgeted) })}
            </Text>
          )
        }
        detail={detail()}
      />
      {isEmpty ? (
        <SpendingEmpty>
          {t('Your spending shows up here, next to its budget.')}
        </SpendingEmpty>
      ) : (
        <div ref={roomRef} className={roomClass}>
          <div className={fillClass}>
            <BarList
              label={t('Spent so far')}
              kind="progress"
              items={rows}
              today={
                isUnderway && budgeted > 0
                  ? { share: daysPassed / dayCount, label: t('Today') }
                  : undefined
              }
              ofLabel={amount => (
                <>
                  {t('of')} {amount}
                </>
              )}
              onSelect={open}
            />
          </div>
        </div>
      )}
    </>
  );
}
