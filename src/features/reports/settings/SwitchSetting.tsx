import type { ComponentProps } from 'react';

import { SettingRow, Switch } from '@/design-system';

/** A setting that is on or off. */
export function SwitchSetting(props: ComponentProps<typeof Switch>) {
  return (
    <SettingRow label={props.label}>
      <Switch {...props} />
    </SettingRow>
  );
}
