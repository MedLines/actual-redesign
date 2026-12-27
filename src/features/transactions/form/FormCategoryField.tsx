import { useTranslation } from 'react-i18next';

import type { PickerProps } from '../pickers/pickerTypes';
import { useCategoryOptions } from '../pickers/useCategoryOptions';

import { Autocomplete } from '@/design-system';

type FormCategoryFieldProps = PickerProps & {
  /** Offers to share the amount between categories. */
  onSplit?: () => void;
  /** With `autoFocus`, the list waits until it is asked for. */
  startsClosed?: boolean;
};

const splitId = 'split';

/** The category of a transaction that is typed. */
export function FormCategoryField({
  onSplit,
  onChange,
  ...field
}: FormCategoryFieldProps) {
  const { t } = useTranslation();
  const categories = useCategoryOptions();
  const split = {
    label: '',
    options: [
      {
        id: splitId,
        label: t('Split transaction'),
        picture: { hue: 'gray', icon: 'split' },
      },
    ],
  } as const;
  return (
    <Autocomplete
      {...field}
      groups={onSplit ? [split, ...categories] : categories}
      onChange={id => (id === splitId ? onSplit?.() : onChange(id))}
    />
  );
}
