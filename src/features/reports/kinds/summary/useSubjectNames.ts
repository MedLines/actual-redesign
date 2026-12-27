import { useTranslation } from 'react-i18next';

import type { SummarySubject } from './summarySubject';

import { useCategoryGroups } from '@/data';

type Option = { id: SummarySubject; label: string; isIncome?: boolean };

/** The subjects a number can have, and the words for each. */
export function useSubjectNames() {
  const { t } = useTranslation();
  const { data: groups = [] } = useCategoryGroups();
  const names: Option[] = [
    { id: 'spending', label: t('All spending') },
    { id: 'income', label: t('All income') },
    { id: 'everything', label: t('Everything') },
  ];
  const categories = groups.map(group => ({
    label: group.name,
    options: group.categories.map(({ id, name }): Option => ({
      id: `category/${id}`,
      label: name,
      isIncome: group.is_income,
    })),
  }));
  const known = [...names, ...categories.flatMap(({ options }) => options)];
  return {
    groups: [{ label: t('Totals'), options: names }, ...categories],
    nameOf: (subject: SummarySubject) =>
      known.find(({ id }) => id === subject)?.label ?? t('A deleted category'),
    /** Money that goes out is shown as what was spent, above zero. */
    isSpent: (subject: SummarySubject) =>
      subject === 'spending' ||
      categories.some(({ options }) =>
        options.some(({ id, isIncome }) => id === subject && !isIncome),
      ),
  };
}
