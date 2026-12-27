import { useTranslation } from 'react-i18next';

import type { LengthPreset, LengthUnit } from './upcomingLength';

export function useLengthLabels() {
  const { t } = useTranslation();
  const presets: Record<LengthPreset, string> = {
    '1': t('1 day'),
    '7': t('1 week'),
    '14': t('2 weeks'),
    oneMonth: t('1 month'),
    currentMonth: t('End of this month'),
  };
  const units: Record<LengthUnit, string> = {
    day: t('Days'),
    week: t('Weeks'),
    month: t('Months'),
    year: t('Years'),
  };
  return { presets, units };
}
