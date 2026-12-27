import { useState } from 'react';

/** Keeps the last id that was open, so a panel is not empty while it closes. */
export function useLastItem(id: string | null): string | null {
  const [lastId, setLastId] = useState(id);
  if (id !== null && id !== lastId) setLastId(id);
  return id ?? lastId;
}
