import { useTranslation } from 'react-i18next';

import { CustomLengthFields } from './CustomLengthFields';
import {
  lengthPresets,
  presetOf,
  readCustomLength,
  writeCustomLength,
} from './upcomingLength';
import { useLengthLabels } from './useLengthLabels';

import { Select, Stack } from '@/design-system';

type ScheduleLengthFieldProps = {
  /** `null` follows the budget. */
  value: string | null;
  onChange: (value: string | null) => void;
};

/** How far ahead one schedule shows, when it is not as the others. */
export function ScheduleLengthField({
  value,
  onChange,
}: ScheduleLengthFieldProps) {
  const { t } = useTranslation();
  const { presets } = useLengthLabels();
  const isCustom = value !== null && presetOf(value) === null;
  return (
    <Stack gap={8}>
      <Select
        label={t('Shows up in the account')}
        value={isCustom ? 'custom' : (value ?? 'default')}
        options={[
          { id: 'default', label: t('As set for all schedules') },
          ...lengthPresets.map(id => ({
            id,
            label:
              id === 'currentMonth'
                ? presets[id]
                : t('{{length}} before', { length: presets[id] }),
          })),
          { id: 'custom', label: t('Custom') },
        ]}
        onChange={id => {
          if (id === 'default') onChange(null);
          else onChange(id === 'custom' ? '3-week' : id);
        }}
      />
      {isCustom && (
        <CustomLengthFields
          value={readCustomLength(value)}
          onChange={custom => onChange(writeCustomLength(custom))}
        />
      )}
    </Stack>
  );
}
