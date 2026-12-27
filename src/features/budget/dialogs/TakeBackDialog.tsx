import { useTranslation } from 'react-i18next';

import { useMoneyMoves } from '../shared/useMoneyMoves';

import type { MonthDialogProps } from './dialogProps';
import { PlaceDialog } from './PlaceDialog';
import { categoryPlaces, hasMoney } from './places';

/** Takes money out of categories when more is budgeted than there is. */
export function TakeBackDialog({ budget, isOpen, onClose }: MonthDialogProps) {
  const { t } = useTranslation();
  const { takeBack } = useMoneyMoves(budget.month);
  return (
    <PlaceDialog
      title={t('Take back from a category')}
      isOpen={isOpen}
      onClose={onClose}
      startAmount={Math.max(0, 0 - budget.toBudget)}
      places={categoryPlaces(budget).filter(hasMoney)}
      onPick={async (place, amount) => {
        const given = Math.min(amount, place.amount);
        await takeBack(place, given);
        return amount - given;
      }}
    />
  );
}
