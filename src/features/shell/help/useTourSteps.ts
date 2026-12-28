import { useTranslation } from 'react-i18next';

import { useBudgetMonth, useDates, useHasBanks } from '@/data';
import type { Hue, IconName } from '@/design-system';
import { monthOf } from '@/lib/months';

export type TourStep = {
  icon: IconName;
  hue: Hue;
  title: string;
  text: string;
};

export function useTourSteps(): TourStep[] {
  const { t } = useTranslation();
  const { today } = useDates();
  const hasBanks = useHasBanks();
  const { data: month } = useBudgetMonth(monthOf(today));
  const isTracking = month?.type === 'tracking';
  return [
    {
      icon: 'wallet',
      hue: 'leaf',
      title: t('Your budget'),
      text: isTracking
        ? t(
            'The amounts you budget are targets for what comes in and goes out. You can change to envelopes in the settings.',
          )
        : t(
            'Categories work like envelopes. You put the money you have in them, then spend from each one.',
          ),
    },
    isTracking
      ? {
          icon: 'chart-columns',
          hue: 'sky',
          title: t('Saved this month'),
          text: t(
            'It compares what came in with what went out. Every month is planned on its own.',
          ),
        }
      : {
          icon: 'chart-columns',
          hue: 'sky',
          title: t('To Budget'),
          text: t(
            'This is the money that has no category yet. Bring it to zero, so that all of it has a job.',
          ),
        },
    {
      icon: 'tag',
      hue: 'amber',
      title: t('Categories'),
      text: t(
        'Press the budgeted amount to change it. The balance is what you can still spend.',
      ),
    },
    {
      icon: 'calendar-clock',
      hue: 'plum',
      title: t('Month by month'),
      text: t(
        'Every month has its own budget. Move between them at the top, or put several side by side.',
      ),
    },
    {
      icon: 'bank-columns',
      hue: 'sea',
      title: t('Your accounts'),
      text: hasBanks
        ? t(
            'Transactions live in accounts. Add one and enter them yourself, import a file, or link your bank.',
          )
        : t(
            'Transactions live in accounts. Add one and enter them yourself, or import a file.',
          ),
    },
    {
      icon: 'search',
      hue: 'gray',
      title: t('Getting around'),
      text: t(
        'Search finds every page, name and transaction. This tour and the documentation are in the menu under the name of your budget.',
      ),
    },
  ];
}
