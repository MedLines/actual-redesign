import type { SyncedPreferences } from '@/data';

/** The columns of the list, in Actual's own names and order. */
const registerColumnIds = [
  'date',
  'account',
  'payee',
  'notes',
  'group',
  'category',
  'payment',
  'deposit',
  'balance',
  'cleared',
] as const;

export type RegisterColumnId = (typeof registerColumnIds)[number];

/** The way Actual saves them. */
export type SavedColumn = { id: RegisterColumnId; hidden: boolean };

const isColumnId = (id: unknown): id is RegisterColumnId =>
  registerColumnIds.some(known => known === id);

function readSaved(text: string | undefined): SavedColumn[] | null {
  if (!text) return null;
  try {
    const saved: unknown = JSON.parse(text);
    if (!Array.isArray(saved)) return null;
    const known = saved.flatMap((column: Partial<SavedColumn>) =>
      isColumnId(column.id)
        ? [{ id: column.id, hidden: column.hidden === true }]
        : [],
    );
    const missing = registerColumnIds
      .filter(id => !known.some(column => column.id === id))
      .map(id => ({ id, hidden: true }));
    return [...known, ...missing];
  } catch {
    return null;
  }
}

/** The columns of one list, or else of every list, or else the usual ones. */
export function columnsOfView(
  viewId: string,
  preferences: SyncedPreferences,
): SavedColumn[] {
  const showsBalance = preferences[`show-balances-${viewId}`] === 'true';
  const hidesCleared = preferences[`hide-cleared-${viewId}`] === 'true';
  return (
    readSaved(preferences[`transaction-table-columns-${viewId}`]) ??
    readSaved(preferences['transaction-table-columns']) ??
    registerColumnIds.map(id => ({
      id,
      hidden:
        id === 'group' ||
        (id === 'balance' && !showsBalance) ||
        (id === 'cleared' && hidesCleared),
    }))
  );
}
