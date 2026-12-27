import type { ReactNode } from 'react';

import { Select, SettingRow } from '@/design-system';

type ChoiceRowProps<Id extends string> = {
  label: string;
  description?: ReactNode;
  value: Id;
  options: readonly { id: Id; label: string }[];
  onChange: (value: Id) => void;
};

/** A setting with a few values to choose from. */
export function ChoiceRow<Id extends string>({
  label,
  description,
  value,
  options,
  onChange,
}: ChoiceRowProps<Id>) {
  return (
    <SettingRow label={label} description={description}>
      <Select
        label={label}
        isLabelHidden
        look="quiet"
        value={value}
        options={options}
        onChange={onChange}
      />
    </SettingRow>
  );
}
