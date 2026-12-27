import type { PickerProps } from './pickerTypes';
import { useAccountOptions } from './useAccountOptions';

import { Autocomplete } from '@/design-system';

type AccountPickerProps = PickerProps & {
  includesClosed?: boolean;
  /** Leaves out one account, such as the one money comes from. */
  excludedId?: string;
};

/** Picks an account by typing a part of its name. */
export function AccountPicker({
  includesClosed,
  excludedId,
  ...field
}: AccountPickerProps) {
  const groups = useAccountOptions({ includesClosed, chosenId: field.value });
  return (
    <Autocomplete
      {...field}
      groups={groups.map(group => ({
        ...group,
        options: group.options.filter(({ id }) => id !== excludedId),
      }))}
    />
  );
}
