import { useTranslation } from 'react-i18next';

import { MonthMenu } from './menus/MonthMenu';
import { useShownMonths } from './shared/useShownMonths';

import { useIsReadOnly } from '@/data';
import { Button, MonthCount, MonthStrip, PageHeader } from '@/design-system';
import { useAddTransaction } from '@/features/transactions';

/** The months to choose from, how many show, and what can be done with the month. */
export function BudgetHeader() {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const {
    most,
    budgetMonths,
    currentMonth,
    month,
    months,
    count,
    goTo,
    setCount,
  } = useShownMonths();
  const addTransaction = useAddTransaction();
  return (
    <PageHeader
      title={t('Budget')}
      isBesideWide
      beside={
        <MonthStrip
          label={t('Month')}
          months={budgetMonths.map(each => ({ month: each }))}
          current={currentMonth}
          selected={[month, ...months.filter(each => each !== month)]}
          onChange={goTo}
        />
      }
      actions={
        <>
          <MonthCount most={most} value={count} onChange={setCount} />
          {!isReadOnly && (
            <Button icon="plus" collapses onPress={() => addTransaction()}>
              {t('Add transaction')}
            </Button>
          )}
          <MonthMenu month={month} size="alone" />
        </>
      }
    />
  );
}
