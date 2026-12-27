import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { useCategoryDialogs } from '../shared/budgetDialogs';
import { categoryPath } from '../shared/useOpenCategory';
import { useOverspent } from '../summary/useOverspent';

import { useOpener } from './useOpener';
import { usePlacePicture } from './usePlacePicture';

import { type BudgetMonth, useIsReadOnly } from '@/data';
import { Dialog, PickGrid } from '@/design-system';

/** Every overspent category. Pressing one covers it, or opens it where there is nothing to cover with. */
export function OverspentPicker({
  budget,
  isOpen,
  onClose,
}: {
  budget: BudgetMonth;
  isOpen: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { month } = budget;
  const overspent = useOverspent(budget);
  const opener = useOpener();
  const pictureOf = usePlacePicture();
  const { openCover } = useCategoryDialogs();
  const navigate = useNavigate();

  const items = overspent.map(({ id, name, balance }) => ({
    id,
    name,
    amount: balance,
  }));

  return (
    <Dialog
      title={
        items.length === 0
          ? t('Nothing is overspent')
          : t('{{count}} overspent', { count: items.length })
      }
      size="small"
      isOpen={isOpen}
      onOpenChange={onClose}
      anchorRef={opener}
    >
      <PickGrid
        label={t('Overspent categories')}
        items={items.map(item => ({ ...item, picture: pictureOf(item) }))}
        onPick={categoryId => {
          if (budget.type === 'envelope' && !isReadOnly) {
            openCover({ month, categoryId });
            return;
          }
          void navigate(categoryPath(month, categoryId));
        }}
      />
    </Dialog>
  );
}
