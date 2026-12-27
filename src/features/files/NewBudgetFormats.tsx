import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import type { NewBudgetFormatChoice } from './NewBudgetForm';

import { media, Select, theme } from '@/design-system';
import { useFormatOptions } from '@/features/settings';

type NewBudgetFormatsProps = {
  value: NewBudgetFormatChoice;
  onChange: (value: NewBudgetFormatChoice) => void;
};

const rowClass = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: theme.space[12],
  [media.phone]: {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    '& > :last-child': { gridColumn: '1 / -1' },
  },
});

export function NewBudgetFormats({ value, onChange }: NewBudgetFormatsProps) {
  const { t } = useTranslation();
  const options = useFormatOptions();
  return (
    <div className={rowClass}>
      <Select
        label={t('Number format')}
        value={value.numberFormat}
        options={options.numbers}
        onChange={numberFormat => onChange({ ...value, numberFormat })}
      />
      <Select
        label={t('Date format')}
        value={value.dateFormat}
        options={options.dates}
        onChange={dateFormat => onChange({ ...value, dateFormat })}
      />
      <Select
        label={t('First day of the week')}
        value={value.firstDayOfWeekIdx}
        options={options.days}
        onChange={firstDayOfWeekIdx =>
          onChange({ ...value, firstDayOfWeekIdx })
        }
      />
    </div>
  );
}
