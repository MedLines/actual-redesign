import type { ComponentProps } from 'react';

import { Segmented, SettingRow } from '@/design-system';

type ChoiceSettingProps<Id extends string> = Pick<
  ComponentProps<typeof Segmented<Id>>,
  'label' | 'value' | 'choices' | 'onChange'
>;

/** A setting with two or three choices that are all in sight. */
export function ChoiceSetting<Id extends string>(
  props: ChoiceSettingProps<Id>,
) {
  return (
    <SettingRow label={props.label}>
      <Segmented {...props} isFullWidth />
    </SettingRow>
  );
}
