import type { ComponentProps } from 'react';

import { Select, SettingRow } from '@/design-system';

type SelectSettingProps<Id extends string> = Pick<
  ComponentProps<typeof Select<Id>>,
  'label' | 'value' | 'options' | 'groups' | 'onChange'
>;

/** A setting with one choice out of many. */
export function SelectSetting<Id extends string>(
  props: SelectSettingProps<Id>,
) {
  return (
    <SettingRow label={props.label}>
      <Select {...props} isLabelHidden look="quiet" />
    </SettingRow>
  );
}
