import { useCallback, useMemo } from 'react';

import { useAddressValues } from '@/navigation';

/** A setting that was taken away is `null`, or it would be left out. */
const write = (settings: object) =>
  JSON.stringify(settings, (_key, value: unknown) =>
    value === undefined ? null : value,
  );

function parse(text: string | null): object {
  if (text === null) return {};
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value !== 'object' || value === null) return {};
    return Object.fromEntries(
      Object.entries(value).map(([key, kept]) => [key, kept ?? undefined]),
    );
  } catch {
    // Someone changed the address by hand, so there is nothing to keep.
    return {};
  }
}

/**
 * Keeps what someone changed in the address, on top of what a report starts
 * with, so that Reload and a shared link show the same report.
 */
export function useAddressSettings<Settings extends object>(
  name: string,
  start: Settings,
) {
  const names = useMemo(() => [name], [name]);
  const [values, setValues] = useAddressValues(names);
  const text = values[name] ?? null;
  const changes = useMemo(() => parse(text) as Partial<Settings>, [text]);
  const settings = useMemo(
    (): Settings => ({ ...start, ...changes }),
    [start, changes],
  );
  const change = useCallback(
    (next: Partial<Settings>) =>
      setValues({ [name]: write({ ...changes, ...next }) }),
    [name, changes, setValues],
  );
  const reset = useCallback(
    () => setValues({ [name]: null }),
    [name, setValues],
  );
  return { settings, change, reset, hasChanges: text !== null };
}
