import { useTranslation } from 'react-i18next';

import { Checkbox } from '@/design-system';

export type OtherSide = {
  /** Only for a transfer whose date changes. */
  isShown: boolean;
  moves: boolean;
  onChange: (moves: boolean) => void;
};

/** Whether the other side of a transfer gets the new date as well. */
export function OtherSideOption({ isShown, moves, onChange }: OtherSide) {
  const { t } = useTranslation();
  if (!isShown) return null;
  return (
    <Checkbox isSelected={moves} onChange={onChange}>
      {t('Change the date on both sides')}
    </Checkbox>
  );
}
