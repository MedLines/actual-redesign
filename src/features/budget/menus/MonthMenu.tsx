import { useTranslation } from 'react-i18next';

import { ActionMenu } from './ActionMenu';
import { useMonthActions } from './useMonthActions';

import { formatMonth } from '@/lib/months';

/** The three dots of a month. */
export function MonthMenu({
  month,
  size,
}: {
  month: string;
  size?: 'alone' | 'row';
}) {
  const { t } = useTranslation();
  const { fill, view, note } = useMonthActions(month);
  return (
    <ActionMenu
      label={t('Actions for {{month}}', { month: formatMonth(month, 'MMMM') })}
      groups={[fill, view, [note]]}
      size={size}
      align="end"
    />
  );
}
