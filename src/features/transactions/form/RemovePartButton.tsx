import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import type { TransactionForm } from './useTransactionForm';

import { IconButton } from '@/design-system';

type RemovePartButtonProps = {
  form: TransactionForm;
  partKey: string;
  /** Its place in the list, counted from one. */
  number: number;
};

/** Takes a part out of a split and leaves the focus at the part beside it. */
export function RemovePartButton({
  form,
  partKey,
  number,
}: RemovePartButtonProps) {
  const { t } = useTranslation();
  const ref = useRef<HTMLSpanElement>(null);
  const remove = () => {
    const buttons = [
      ...(ref.current
        ?.closest('form')
        ?.querySelectorAll<HTMLElement>('[data-remove-part] button') ?? []),
    ];
    (buttons[number - 2] ?? buttons[number])?.focus();
    form.removePart(partKey);
  };
  return (
    <span ref={ref} data-remove-part>
      <IconButton
        icon="close"
        label={t('Remove part {{number}}', { number })}
        size="row"
        look="quiet"
        onPress={remove}
      />
    </span>
  );
}
