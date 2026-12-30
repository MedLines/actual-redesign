import { useCallback, useMemo } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';

import { goBack } from './goBack';

export const DIALOG = 'dialog';
const ITEM = 'item';
const OPENED_HERE = 'openedHere';

export type DialogState = {
  isOpen: boolean;
  /** What the dialog is about: a category, a transaction. */
  itemId: string | null;
  open: (itemId?: string) => void;
  /** To go to another page instead, navigate there: that closes it too. */
  close: () => void;
};

/** One dialog in the address. Back closes it, and only one is open at a time. */
export function useDialog(name: string): DialogState {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isOpen = params.get(DIALOG) === name;
  const wasOpenedHere = location.state?.[OPENED_HERE] === true;
  const itemId = isOpen ? params.get(ITEM) : null;

  const open = useCallback(
    (id?: string) => {
      setParams(
        current => {
          const next = new URLSearchParams(current);
          next.set(DIALOG, name);
          if (id === undefined) next.delete(ITEM);
          else next.set(ITEM, id);
          return next;
        },
        { preventScrollReset: true, state: { [OPENED_HERE]: true } },
      );
    },
    [name, setParams],
  );

  const close = useCallback(() => {
    if (wasOpenedHere) {
      goBack(navigate);
      return;
    }
    setParams(
      current => {
        const next = new URLSearchParams(current);
        next.delete(DIALOG);
        next.delete(ITEM);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  }, [navigate, setParams, wasOpenedHere]);

  return useMemo(
    () => ({ isOpen, itemId, open, close }),
    [isOpen, itemId, open, close],
  );
}
