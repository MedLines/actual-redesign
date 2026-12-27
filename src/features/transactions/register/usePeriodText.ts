import { useTranslation } from 'react-i18next';

import { useDayText } from '@/features/shared';

type Period = { start: string | null; end: string | null };

/** `Dec 1 to Dec 31`, or one side of it. */
export function usePeriodText(): (period: Period) => string {
  const { t } = useTranslation();
  const dayText = useDayText();
  return ({ start, end }) => {
    if (start === null) return t('Until {{day}}', { day: dayText(end ?? '') });
    if (end === null) return t('From {{day}}', { day: dayText(start) });
    return start === end
      ? dayText(start)
      : t('{{start}} to {{end}}', { start: dayText(start), end: dayText(end) });
  };
}
