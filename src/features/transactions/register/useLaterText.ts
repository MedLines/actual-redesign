import { useTranslation } from 'react-i18next';

import type { UpcomingRows } from './useUpcomingRows';

import { useDayText } from '@/features/shared';

/** `5 more by Jan 2`, for the scheduled payments that are folded away. */
export function useLaterText(): (rows: UpcomingRows) => string {
  const { t } = useTranslation();
  const dayText = useDayText();
  return ({ waiting, later }) => {
    const count = later.length;
    const day = dayText(later.at(-1)?.date ?? '');
    return waiting.length > 0
      ? t('{{count}} more by {{day}}', { count, day })
      : t('{{count}} payments by {{day}}', {
          count,
          day,
          defaultValue_one: '{{count}} payment by {{day}}',
        });
  };
}
