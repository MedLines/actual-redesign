import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { useUndoAction } from '@/data';
import { toast } from '@/design-system';

/** Says what was just done, with a button that takes it back. */
export function useUndoToast(): (
  text: string,
  /** For a change that Actual itself cannot undo. */
  takeBack?: () => Promise<unknown>,
) => void {
  const { t } = useTranslation();
  const { undo, canUndo } = useUndoAction();
  return useCallback(
    async (text, takeBack) => {
      // Actual does not remember a change with very many steps.
      const canTakeBack = takeBack !== undefined || (await canUndo());
      const onPress = () => void (takeBack ?? undo)();
      toast({
        text,
        action: canTakeBack ? { label: t('Undo'), onPress } : undefined,
      });
    },
    [t, undo, canUndo],
  );
}
