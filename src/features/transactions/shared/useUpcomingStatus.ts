import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import type { UpcomingTransaction } from '@/data';
import type { Hue } from '@/design-system';

type UpcomingStatus = {
  text: string;
  tone: 'negative' | 'due' | 'soft';
  hue: Hue;
};

/** How an expected payment stands, in words and in colour. */
export function useUpcomingStatus(): (
  row: Pick<UpcomingTransaction, 'status'>,
) => UpcomingStatus {
  const { t } = useTranslation();
  return useCallback(
    ({ status }) => {
      const looks: Record<UpcomingTransaction['status'], UpcomingStatus> = {
        missed: { text: t('Missed'), tone: 'negative', hue: 'red' },
        due: { text: t('Due today'), tone: 'due', hue: 'amber' },
        upcoming: { text: t('Upcoming'), tone: 'soft', hue: 'sky' },
      };
      return looks[status];
    },
    [t],
  );
}
