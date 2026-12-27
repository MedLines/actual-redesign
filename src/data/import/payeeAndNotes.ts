import type { ImportedTransaction, ParseFileOptions } from '../types';

/** Some banks write the payee in the memo, some only there. */
export function payeeAndNotes(
  payee: string | null,
  memo: string | null,
  { swapPayeeAndMemo = false, importNotes = true }: ParseFileOptions,
  usesMemoWhenMissing: boolean,
): Pick<ImportedTransaction, 'payee_name' | 'imported_payee' | 'notes'> {
  const [first, second] = swapPayeeAndMemo ? [memo, payee] : [payee, memo];
  const isMissing = !first && usesMemoWhenMissing;
  const name = first || (isMissing ? second : null) || null;
  return {
    payee_name: name,
    imported_payee: name,
    notes: importNotes && !isMissing ? second || null : null,
  };
}
