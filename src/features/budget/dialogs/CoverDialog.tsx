import { useTranslation } from 'react-i18next';

import { useMoneyMoves } from '../shared/useMoneyMoves';

import type { CategoryDialogProps } from './dialogProps';
import { PlaceDialog } from './PlaceDialog';
import { categoryPlaces, hasMoney, toBudgetPlace } from './places';
import { RolloverCheckbox } from './RolloverCheckbox';

/** Brings money to a category that is overspent or empty. */
export function CoverDialog({
  budget,
  category,
  isOpen,
  onClose,
}: CategoryDialogProps) {
  const { t } = useTranslation();
  const { name, balance } = category;
  const { cover, transfer } = useMoneyMoves(budget.month);
  const isOverspent = balance < 0;
  return (
    <PlaceDialog
      title={
        isOverspent
          ? t('Cover {{name}} from', { name })
          : t('Add money to {{name}} from', { name })
      }
      isOpen={isOpen}
      onClose={onClose}
      startAmount={Math.max(0, 0 - balance)}
      places={[
        toBudgetPlace(budget, t),
        ...categoryPlaces(budget, category.id),
      ].filter(hasMoney)}
      onPick={async (place, amount) => {
        const given = Math.min(amount, place.amount);
        await (isOverspent
          ? cover(category, place, given)
          : transfer(place, category, given));
        return amount - given;
      }}
    >
      <RolloverCheckbox category={category} month={budget.month} />
    </PlaceDialog>
  );
}
