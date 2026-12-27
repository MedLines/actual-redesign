import { useTranslation } from 'react-i18next';

import type { ScheduleForm } from './scheduleForm';

export type ScheduleProblems = Partial<
  Record<
    'amount' | 'amountTo' | 'payee' | 'date' | 'times' | 'endDate' | 'name',
    string
  >
>;

/** What is still missing, in words that say how to put it right. */
export function useScheduleProblems(): (
  form: ScheduleForm,
) => ScheduleProblems {
  const { t } = useTranslation();
  return form => {
    const { amount, amountTo, amountOp, payee, date, repeats, custom } = form;
    const problems: ScheduleProblems = {};
    if (!amount) problems.amount = t('Type an amount.');
    if (amountOp === 'isbetween' && !amountTo) {
      problems.amountTo = t('Type the highest amount.');
    }
    if (!payee) problems.payee = t('Choose who it is for.');
    if (!date) problems.date = t('Choose a date.');
    if (repeats === 'custom') {
      if (custom.ends === 'after_n_occurrences' && !custom.times) {
        problems.times = t('Type how many times.');
      }
      if (custom.ends === 'on_date' && !custom.endDate) {
        problems.endDate = t('Choose the day it ends.');
      } else if (
        custom.ends === 'on_date' &&
        custom.endDate &&
        date &&
        custom.endDate < date
      ) {
        problems.endDate = t('It ends before it starts.');
      }
    }
    return problems;
  };
}
