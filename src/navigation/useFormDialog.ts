import { useState } from 'react';

import { type DialogState, useDialog } from './useDialog';

export type FormDialogState = DialogState & {
  /** Changes each time the dialog opens, so that its form starts afresh. `0` until then. */
  key: number;
};

/**
 * A dialog with a form. While it closes it stays there with its last item, so
 * give `key` to the component that holds the form and `isOpen` to its dialog.
 */
export function useFormDialog(name: string): FormDialogState {
  const dialog = useDialog(name);
  const { isOpen, itemId } = dialog;
  // One that is open from the start has opened once.
  const [shown, setShown] = useState({ key: isOpen ? 1 : 0, isOpen, itemId });

  if (isOpen && (!shown.isOpen || itemId !== shown.itemId)) {
    setShown({ key: shown.key + 1, isOpen, itemId });
  } else if (!isOpen && shown.isOpen) {
    setShown({ ...shown, isOpen });
  }
  return { ...dialog, key: shown.key, itemId: shown.itemId };
}
