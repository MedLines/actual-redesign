import { useTranslation } from 'react-i18next';

import { ChoiceRow } from './ChoiceRow';

import {
  type UpcomingLength,
  usePreferenceActions,
  usePreferences,
} from '@/data';

/** How far ahead the payments of schedules show. */
export function UpcomingRow() {
  const { t } = useTranslation();
  const { data: preferences = {} } = usePreferences();
  const { setPreference } = usePreferenceActions();
  const value = preferences.upcomingScheduledTransactionLength ?? '7';
  const usual: readonly { id: UpcomingLength; label: string }[] = [
    { id: '1', label: t('1 day') },
    { id: '7', label: t('1 week') },
    { id: '14', label: t('2 weeks') },
    { id: 'oneMonth', label: t('1 month') },
    { id: 'currentMonth', label: t('Rest of the month') },
  ];
  const ownLabel = () => {
    const [, count = value, unit = 'day'] = /^(\d+)-(\w+)$/.exec(value) ?? [];
    return new Intl.NumberFormat('en', {
      style: 'unit',
      unit,
      unitDisplay: 'long',
    }).format(Number(count));
  };
  const options = usual.some(({ id }) => id === value)
    ? usual
    : [...usual, { id: value, label: ownLabel() }];
  return (
    <ChoiceRow
      label={t('Upcoming payments')}
      description={t('How far ahead schedules show')}
      value={value}
      options={options}
      onChange={id =>
        void setPreference('upcomingScheduledTransactionLength', id)
      }
    />
  );
}
