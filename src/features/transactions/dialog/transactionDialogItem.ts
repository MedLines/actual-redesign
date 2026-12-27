export type TransactionDefaults = {
  accountId?: string;
  categoryId?: string;
  date?: string;
};

/** What the transaction dialog is about, written into the address. */
export type TransactionDialogItem =
  | { kind: 'edit'; transactionId: string }
  | ({ kind: 'add' } & TransactionDefaults);

const NEW = 'new?';

export function writeTransactionDefaults(
  defaults: TransactionDefaults,
): string | undefined {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(defaults)) {
    if (value !== undefined) params.set(name, value);
  }
  return params.size > 0 ? `${NEW}${params}` : undefined;
}

export function readTransactionDialogItem(
  item: string | null,
): TransactionDialogItem {
  if (item === null) return { kind: 'add' };
  if (!item.startsWith(NEW)) return { kind: 'edit', transactionId: item };
  const params = new URLSearchParams(item.slice(NEW.length));
  return {
    kind: 'add',
    accountId: params.get('accountId') ?? undefined,
    categoryId: params.get('categoryId') ?? undefined,
    date: params.get('date') ?? undefined,
  };
}
