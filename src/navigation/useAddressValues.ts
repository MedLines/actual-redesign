import { useCallback, useInsertionEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router';

type Values<Name extends string> = Partial<Record<Name, string | null>>;

/** Like `useAddressState`, for values that can change together in one step. */
export function useAddressValues<Name extends string>(
  names: readonly Name[],
): [
  Record<Name, string | null>,
  (values: Values<Name>, options?: { isStep?: boolean }) => void,
] {
  const [params, setParams] = useSearchParams();
  // The router's setter knows only the address of its own render.
  const latestSetParams = useRef(setParams);
  useInsertionEffect(() => {
    latestSetParams.current = setParams;
  });
  const values = useMemo(
    () =>
      Object.fromEntries(names.map(name => [name, params.get(name)])) as Record<
        Name,
        string | null
      >,
    [names, params],
  );
  const setValues = useCallback(
    (changed: Values<Name>, { isStep = false } = {}) => {
      latestSetParams.current(
        current => {
          const next = new URLSearchParams(current);
          for (const [name, value] of Object.entries<string | null | undefined>(
            changed,
          )) {
            if (value) next.set(name, value);
            else next.delete(name);
          }
          return next;
        },
        { replace: !isStep, preventScrollReset: true },
      );
    },
    [],
  );
  return [values, setValues];
}
