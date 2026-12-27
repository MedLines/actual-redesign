import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FlushRows } from '../FlushRows';

import { CustomInterval } from './CustomInterval';

import { usePreferenceActions, usePreferences } from '@/data';
import { Card, CardHeader, Select, SettingRow } from '@/design-system';

/** How often the banks are asked for something new. */
export function IntervalCard() {
  const { t } = useTranslation();
  const { data: preferences } = usePreferences();
  const { setPreference } = usePreferenceActions();
  const [isCustom, setIsCustom] = useState(false);
  const minutes = preferences?.['bank-sync-interval'] ?? '1440';
  const options = [
    { id: '0', label: t('Never') },
    { id: '720', label: t('Every 12 hours') },
    { id: '1440', label: t('Every day') },
    { id: '10080', label: t('Every week') },
    { id: 'custom', label: t('Custom interval') },
  ];
  const showsCustom = isCustom || !options.some(({ id }) => id === minutes);
  const save = (next: number) =>
    void setPreference('bank-sync-interval', `${next}`);

  return (
    <Card>
      <CardHeader look="plain" title={t('Automatic syncing')} />
      <FlushRows>
        <SettingRow label={t('Sync')}>
          <Select
            look="quiet"
            label={t('Sync accounts')}
            isLabelHidden
            value={showsCustom ? 'custom' : minutes}
            options={options}
            onChange={id => {
              setIsCustom(id === 'custom');
              if (id !== 'custom') save(Number(id));
            }}
          />
        </SettingRow>
      </FlushRows>
      {showsCustom && (
        <CustomInterval
          minutes={Number(minutes)}
          onChange={next => save(next)}
        />
      )}
    </Card>
  );
}
