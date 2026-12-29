import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { PickerProps } from '../pickers/pickerTypes';
import { useCategoryOptions } from '../pickers/useCategoryOptions';

import { NewCategoryDialog } from './NewCategoryDialog';

import { Autocomplete } from '@/design-system';

type FormCategoryFieldProps = PickerProps & {
  /** Offers to share the amount between categories. */
  onSplit?: () => void;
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
  const [created, setCreated] = useState({ name: '', count: 0 });
  const [isCreating, setIsCreating] = useState(false);
  const fieldRef = useRef<Element>(null);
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
    <>
      <Autocomplete
        {...field}
        groups={onSplit ? [split, ...categories] : categories}
        onChange={id => (id === splitId ? onSplit?.() : onChange(id))}
        onCreate={name => {
          fieldRef.current = document.activeElement;
          setCreated(({ count }) => ({ name, count: count + 1 }));
          setIsCreating(true);
        }}
      />
      {created.count > 0 && (
        <NewCategoryDialog
          key={created.count}
          startName={created.name}
          field={fieldRef}
          isOpen={isCreating}
          onClose={() => setIsCreating(false)}
          onCreated={onChange}
        />
      )}
    </>
  );
}
