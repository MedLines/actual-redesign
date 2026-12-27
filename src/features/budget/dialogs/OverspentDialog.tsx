import { budgetDialogs } from '../shared/budgetDialogs';

import { OverspentPicker } from './OverspentPicker';

import { useBudgetMonth } from '@/data';
import { useFormDialog } from '@/navigation';

/** Every overspent category of a month, to choose the one to look after. */
export function OverspentDialog() {
  const { key, isOpen, itemId, close } = useFormDialog(budgetDialogs.overspent);
  const { data: budget } = useBudgetMonth(itemId ?? '');
  if (!itemId || budget?.month !== itemId) return null;
  return (
    <OverspentPicker
      key={key}
      budget={budget}
      isOpen={isOpen}
      onClose={close}
    />
  );
}
