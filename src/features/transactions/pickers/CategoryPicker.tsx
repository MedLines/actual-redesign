import type { PickerProps } from './pickerTypes';
import { useCategoryOptions } from './useCategoryOptions';

import { Autocomplete } from '@/design-system';

type CategoryPickerProps = PickerProps & {
  /** `2026-12`: shows what is left in that month behind each name. */
  month?: string;
};

/** Picks a category by typing a part of its name. */
export function CategoryPicker({ month, ...field }: CategoryPickerProps) {
  const groups = useCategoryOptions({ month });
  return <Autocomplete {...field} groups={groups} />;
}
