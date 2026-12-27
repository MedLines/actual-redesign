import { useTranslation } from 'react-i18next';

import { useUndo } from '@/data';
import { toast } from '@/design-system';

/** Undo and redo from the keyboard or search, which say that they worked. */
export function useHistorySteps() {
  const { t } = useTranslation();
  const { canUndo, canRedo, undo, redo } = useUndo();
  return {
    undo: async () => {
      if (!canUndo) {
        toast({ text: t('There is nothing to undo') });
        return;
      }
      await undo();
      toast({
        text: t('Undone'),
        action: { label: t('Redo'), onPress: () => void redo() },
      });
    },
    redo: async () => {
      if (!canRedo) {
        toast({ text: t('There is nothing to redo') });
        return;
      }
      await redo();
      toast({ text: t('Done again') });
    },
  };
}
