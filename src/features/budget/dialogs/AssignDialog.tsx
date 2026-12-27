import { useTranslation } from 'react-i18next';

import { useMoneyMoves } from '../shared/useMoneyMoves';

import type { MonthDialogProps } from './dialogProps';
import { PlaceDialog } from './PlaceDialog';
import { categoryPlaces, overspentFirst } from './places';

/** Gives money without a job to a category. */
export function AssignDialog({ budget, isOpen, onClose }: MonthDialogProps) {
  const { t } = useTranslation();
  const { assign } = useMoneyMoves(budget.month);
  return (
    <PlaceDialog
      title={t('Assign to a category')}
      isOpen={isOpen}
      onClose={onClose}
      startAmount={Math.max(0, budget.toBudget)}
      places={overspentFirst(categoryPlaces(budget))}
      onPick={async (place, amount) => {
        await assign(place, amount);
        return 0;
      }}
    />
  );
}
