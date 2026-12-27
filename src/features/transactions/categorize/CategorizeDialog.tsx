import { CategorizeSteps } from './CategorizeSteps';

import { useFormDialog } from '@/navigation';

/** Gives one transaction after the other its category. */
export function CategorizeDialog() {
  const { key, isOpen, itemId, close } = useFormDialog('categorize');
  if (key === 0 && !isOpen) return null;
  return (
    <CategorizeSteps key={key} isOpen={isOpen} item={itemId} onClose={close} />
  );
}
