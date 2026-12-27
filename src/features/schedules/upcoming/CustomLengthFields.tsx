import { useTranslation } from 'react-i18next';

import { type CustomLength, lengthUnits } from './upcomingLength';
import { useLengthLabels } from './useLengthLabels';

import { Grid, NumberField, Select } from '@/design-system';

type CustomLengthFieldsProps = {
  value: CustomLength;
  onChange: (value: CustomLength) => void;
};

export function CustomLengthFields({
  value,
  onChange,
}: CustomLengthFieldsProps) {
  const { t } = useTranslation();
  const { units } = useLengthLabels();
  return (
    <Grid columns={2} phoneColumns={2}>
      <NumberField
        min={1}
        max={999}
        label={t('How many')}
        value={value.count}
        onChange={count => onChange({ ...value, count })}
      />
      <Select
        label={t('Unit')}
        value={value.unit}
        options={lengthUnits.map(id => ({ id, label: units[id] }))}
        onChange={unit => onChange({ ...value, unit })}
      />
    </Grid>
  );
}
