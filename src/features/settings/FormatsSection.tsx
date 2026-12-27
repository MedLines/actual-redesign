import { useTranslation } from 'react-i18next';

import { ChoiceRow } from './ChoiceRow';
import { SettingsSection } from './SettingsSection';
import { useChooseCurrency } from './useChooseCurrency';
import { useFormatOptions } from './useFormatOptions';

import { usePreferenceActions, usePreferences } from '@/data';
import { SettingRow, Switch } from '@/design-system';
import { useHiddenAmounts } from '@/features/shell';

export function FormatsSection() {
  const { t } = useTranslation();
  const { data: preferences = {} } = usePreferences();
  const { setPreference } = usePreferenceActions();
  const chooseCurrency = useChooseCurrency();
  const options = useFormatOptions();
  const { areHidden, toggle } = useHiddenAmounts();
  const currency = preferences.defaultCurrencyCode ?? '';
  return (
    <SettingsSection id="formats" title={t('Numbers and dates')}>
      <ChoiceRow
        label={t('Numbers')}
        value={preferences.numberFormat ?? 'comma-dot'}
        options={options.numbers}
        onChange={id => void setPreference('numberFormat', id)}
      />
      <ChoiceRow
        label={t('Currency')}
        value={currency}
        options={options.currencies}
        onChange={id => void chooseCurrency(id)}
      />
      {currency !== '' && (
        <ChoiceRow
          label={t('Currency sign')}
          value={preferences.currencySymbolPosition ?? 'before'}
          options={[
            { id: 'before', label: t('Before the amount') },
            { id: 'after', label: t('After the amount') },
          ]}
          onChange={id => void setPreference('currencySymbolPosition', id)}
        />
      )}
      <ChoiceRow
        label={t('Dates')}
        value={preferences.dateFormat ?? 'MM/dd/yyyy'}
        options={options.dates}
        onChange={id => void setPreference('dateFormat', id)}
      />
      <ChoiceRow
        label={t('First day of the week')}
        value={preferences.firstDayOfWeekIdx ?? '0'}
        options={options.days}
        onChange={id => void setPreference('firstDayOfWeekIdx', id)}
      />
      <ChoiceRow
        label={t('Cents')}
        value={preferences.hideFraction ?? 'false'}
        options={[
          { id: 'false', label: t('On main numbers') },
          { id: 'true', label: t('Never') },
        ]}
        onChange={id => void setPreference('hideFraction', id)}
      />
      <SettingRow label={t('Hide amounts')}>
        <Switch
          label={t('Hide amounts')}
          isSelected={areHidden}
          onChange={() => void toggle()}
        />
      </SettingRow>
    </SettingsSection>
  );
}
