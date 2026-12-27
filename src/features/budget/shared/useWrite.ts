import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { toast } from '@/design-system';
import { useUndoToast } from '@/features/shared';

/** Does a write and says what was done, with Undo. Says so too when it was refused. */
export function useWrite(): (
  write: () => Promise<unknown>,
  doneText: string,
) => Promise<void> {
  const { t } = useTranslation();
  const sayDone = useUndoToast();
  return useCallback(
    async (write, doneText) => {
      try {
        await write();
        sayDone(doneText);
      } catch {
        toast({
          kind: 'problem',
          text: t('That was not saved. Try again.'),
        });
      }
    },
    [sayDone, t],
  );
}
