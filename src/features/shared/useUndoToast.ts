import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { useUndoAction } from '@/data';
import { toast } from '@/design-system';

/** Says what was just done, with a button that takes it back. */
export function useUndoToast(): (text: string) => void {
  const { t } = useTranslation();
  const undo = useUndoAction();
  return useCallback(
    text =>
      void toast({
        text,
        action: { label: t('Undo'), onPress: () => void undo() },
      }),
    [t, undo],
  );
}
