import { useSearchParams } from 'react-router';

import { DIALOG, useDialog } from './useDialog';

/** Whichever dialog the address asks for, for what decides about all of them. */
export function useOpenDialog(): { name: string | null; close: () => void } {
  const [params] = useSearchParams();
  const name = params.get(DIALOG);
  const { close } = useDialog(name ?? '');
  return { name, close };
}
