import { useTranslation } from 'react-i18next';

import { useMoneyMoves } from '../shared/useMoneyMoves';

import type { CategoryDialogProps } from './dialogProps';
import { PlaceDialog } from './PlaceDialog';
import { categoryPlaces, toBudgetPlace } from './places';
import { RolloverCheckbox } from './RolloverCheckbox';

/** Moves what a category has left somewhere else. */
export function TransferDialog({
  budget,
  category,
  isOpen,
  onClose,
}: CategoryDialogProps) {
  const { t } = useTranslation();
  const { transfer } = useMoneyMoves(budget.month);
  return (
    <PlaceDialog
      title={t('Move from {{name}} to', { name: category.name })}
      isOpen={isOpen}
      onClose={onClose}
      startAmount={Math.max(0, category.balance)}
      places={[
        toBudgetPlace(budget, t),
        ...categoryPlaces(budget, category.id),
      ]}
      onPick={async (place, amount) => {
        await transfer(category, place, amount);
        return 0;
      }}
    >
      <RolloverCheckbox category={category} month={budget.month} />
    </PlaceDialog>
  );
}
