import { useTranslation } from 'react-i18next';

import { useDates } from '@/data';
import { dayOfTimestamp } from '@/lib/dates';

/** When a bank last answered: the time of today, or the day. */
export function useLastSync(): (timestamp: string | null) => string {
  const { i18n } = useTranslation();
  const { today, format } = useDates();
  const time = new Intl.DateTimeFormat(i18n.language, { timeStyle: 'short' });
  return timestamp => {
    if (timestamp === null) return '';
    const day = dayOfTimestamp(timestamp);
    return day === today
      ? time.format(Number(timestamp))
      : format(day, 'MMM d');
  };
}
