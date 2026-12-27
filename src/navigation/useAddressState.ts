import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

type SetOptions = {
  /** Adds a step to Back. Off for things you adjust, such as a filter. */
  isStep?: boolean;
};

/** A value kept in the address, so that Reload, Back and a shared link show the same thing. */
export function useAddressState(
  name: string,
): [string | null, (value: string | null, options?: SetOptions) => void] {
  const [params, setParams] = useSearchParams();

  const setValue = useCallback(
    (value: string | null, { isStep = false }: SetOptions = {}) => {
      setParams(
        current => {
          const next = new URLSearchParams(current);
          if (value === null) next.delete(name);
          else next.set(name, value);
          return next;
        },
        { replace: !isStep, preventScrollReset: true },
      );
    },
    [name, setParams],
  );

  return [params.get(name), setValue];
}
