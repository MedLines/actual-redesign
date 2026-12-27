import { useNavigate } from 'react-router';

import { useHiddenAmounts } from '../sidebar/useHiddenAmounts';

import { useHistorySteps } from './useHistorySteps';

import { useShortcuts } from '@/features/shortcuts';
import { useSyncNow } from '@/features/sync';
import { useAddTransaction } from '@/features/transactions';
import { paths, useDialog } from '@/navigation';

/** The keys that do the same on every page of a budget. */
export function useShellShortcuts() {
  const navigate = useNavigate();
  const search = useDialog('search');
  const shortcutList = useDialog('shortcuts');
  const addTransaction = useAddTransaction();
  const { toggle } = useHiddenAmounts();
  const { undo, redo } = useHistorySteps();
  const { syncNow } = useSyncNow();

  useShortcuts(
    {
      'mod+k': () => search.open(),
      'mod+o': () => void navigate(paths.files()),
      'mod+s': () => void syncNow(),
      'mod+shift+p': () => void toggle(),
    },
    { worksWhileTyping: true },
  );
  useShortcuts(
    { 'mod+z': () => void undo(), 'mod+shift+z': () => void redo() },
    { worksUntilTyped: true },
  );
  useShortcuts({
    n: () => addTransaction(),
    h: () => void toggle(),
    '?': () => shortcutList.open(),
  });
}
