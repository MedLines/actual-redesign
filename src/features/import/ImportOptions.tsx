import { useTranslation } from 'react-i18next';

import { SwitchRow } from './SwitchRow';
import type { ImportDraft } from './useImportDraft';

import { useDates } from '@/data';
import { DateField, NumberField, SettingRow } from '@/design-system';

/** What happens with the transactions once the file is read. */
export function ImportOptions({ draft }: { draft: ImportDraft }) {
  const { t } = useTranslation();
  const { today } = useDates();
  const { settings, changeSettings, choices, changeChoices } = draft;
  return (
    <>
      <SettingRow label={t('Only from')}>
        <DateField
          isLabelHidden
          label={t('Only from')}
          value={choices.since}
          max={today}
          onChange={since => changeChoices({ since })}
        />
      </SettingRow>
      <SwitchRow
        label={t('Swap in and out')}
        isSelected={settings.flipAmount}
        onChange={flipAmount => changeSettings({ flipAmount })}
      />
      <SettingRow label={t('Multiply amounts by')}>
        <NumberField
          isLabelHidden
          label={t('Multiply amounts by')}
          decimals={4}
          value={settings.multiplier}
          onChange={multiplier =>
            changeSettings({ multiplier: multiplier || 1 })
          }
        />
      </SettingRow>
      <SwitchRow
        label={t('Bring in notes')}
        isSelected={settings.importNotes}
        onChange={importNotes => changeSettings({ importNotes })}
      />
      <SwitchRow
        label={t('Merge with what is already here')}
        isSelected={choices.merges}
        onChange={merges => changeChoices({ merges })}
      />
      <SwitchRow
        label={t('Mark as cleared')}
        isSelected={choices.clears}
        onChange={clears => changeChoices({ clears })}
      />
      <SwitchRow
        label={t('Bring back what you deleted')}
        isSelected={settings.reimportDeleted}
        onChange={reimportDeleted => changeSettings({ reimportDeleted })}
      />
    </>
  );
}
