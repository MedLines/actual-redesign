import type { ComponentProps } from 'react';

import { NumberField, SettingRow } from '@/design-system';

/** A setting that is a number, such as a share a year. */
export function NumberSetting(
  props: Omit<ComponentProps<typeof NumberField>, 'isLabelHidden'>,
) {
  return (
    <SettingRow label={props.label}>
      <NumberField {...props} isLabelHidden />
    </SettingRow>
  );
}
