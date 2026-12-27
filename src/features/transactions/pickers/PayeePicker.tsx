import type { PickerProps } from './pickerTypes';
import { usePayeeOptions } from './usePayeeOptions';

import { usePayeeActions } from '@/data';
import { Autocomplete } from '@/design-system';

type PayeePickerProps = PickerProps & {
  /** Offers to add the name that was typed. The new payee is picked at once. */
  allowsCreate?: boolean;
  /** Offers accounts, to move money between them. On unless switched off. */
  includesTransfers?: boolean;
};

/** Picks a payee by typing a part of its name, favourites first. */
export function PayeePicker({
  allowsCreate = false,
  includesTransfers = true,
  onChange,
  ...field
}: PayeePickerProps) {
  const groups = usePayeeOptions({ includesTransfers });
  const { createPayee } = usePayeeActions();
  const create = async (name: string) => onChange(await createPayee({ name }));
  return (
    <Autocomplete
      {...field}
      groups={groups}
      onChange={onChange}
      onCreate={allowsCreate ? name => void create(name) : undefined}
    />
  );
}
