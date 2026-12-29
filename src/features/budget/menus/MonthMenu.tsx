import { useTranslation } from 'react-i18next';

import { ActionMenu } from './ActionMenu';
import { useMonthActions } from './useMonthActions';

import { formatMonth } from '@/lib/months';

/** The three dots of a month. */
export function MonthMenu({
  month,
  size,
  appears,
}: {
  month: string;
  size?: 'alone' | 'row' | 'small';
  /** `onRowHover` keeps a header with several months calm. */
  appears?: 'always' | 'onRowHover';
}) {
  const { t } = useTranslation();
  const { fill, view, note } = useMonthActions(month);
  return (
    <ActionMenu
      label={t('Actions for {{month}}', { month: formatMonth(month, 'MMMM') })}
      groups={[fill, view, [note]]}
      size={size}
      appears={appears}
      align="end"
    />
  );
}
