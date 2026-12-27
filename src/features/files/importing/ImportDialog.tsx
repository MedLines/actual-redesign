import { useState } from 'react';

import { ImportedDialog } from './ImportedDialog';
import { ImportForm } from './ImportForm';

import type { ImportedBudget } from '@/data';
import { useFormDialog } from '@/navigation';

/** Brings a whole budget in from another app, then says what came with it. */
export function ImportDialog() {
  const { key, isOpen, itemId, close } = useFormDialog('import-budget');
  const [imported, setImported] = useState<{
    key: typeof key;
    budget: ImportedBudget;
  } | null>(null);
  if (imported?.key === key) {
    return (
      <ImportedDialog
        budget={imported.budget}
        isOpen={isOpen}
        onClose={close}
      />
    );
  }
  return (
    <ImportForm
      key={key}
      firstSource={itemId}
      isOpen={isOpen}
      onImported={budget => setImported({ key, budget })}
      onClose={close}
    />
  );
}
