import type { NewTransaction, Transaction } from './transaction';

export type ImportFileType =
  | 'csv'
  | 'tsv'
  | 'qif'
  | 'ofx'
  | 'qfx'
  | 'xlsx'
  | 'xml';

export type TextEncoding =
  | 'auto'
  | 'utf-8'
  | 'utf-16le'
  | 'iso-8859-1'
  | 'windows-1252';

export type ParseFileOptions = {
  hasHeaderRow?: boolean;
  /** Guessed from the first lines unless given. */
  delimiter?: string;
  skipStartLines?: number;
  skipEndLines?: number;
  encoding?: TextEncoding;
  /** OFX only: use the memo when the payee is missing. */
  fallbackMissingPayeeToMemo?: boolean;
  swapPayeeAndMemo?: boolean;
  importNotes?: boolean;
};

/** A file of a bank, before it is read. */
export type ImportFile = { name: string; bytes: Uint8Array };

/** One row of a file whose columns still have to be matched to fields. */
export type ImportRow = Record<string, string>;

/** One transaction of a file that says itself which field is which. */
export type ImportedTransaction = {
  /**
   * `2026-12-26`, or as the file wrote it when `hasOwnDates` is set or it cannot
   * be read. Empty when it is missing.
   */
  date: string;
  /** In whole units, as the file wrote it. `null` when it cannot be read. */
  amount: number | null;
  /** What the file has in place of an amount. */
  amountText?: string;
  payee_name: string | null;
  imported_payee: string | null;
  notes: string | null;
  category: string | null;
  imported_id: string | null;
};

export type ParsedFile =
  | { kind: 'rows'; columns: string[]; rows: ImportRow[]; errors: string[] }
  | {
      kind: 'transactions';
      /** The dates still have to be read with an `ImportDateFormat`. */
      hasOwnDates: boolean;
      transactions: ImportedTransaction[];
      errors: string[];
    };

export type ImportDateFormat =
  | 'yyyy mm dd'
  | 'yy mm dd'
  | 'mm dd yyyy'
  | 'mm dd yy'
  | 'dd mm yyyy'
  | 'dd mm yy';

/**
 * How the columns become amounts. `single`: one signed column. `split`: one
 * column for money in and one for money out. `in-out`: one amount column, and
 * a second one that says which way the money went.
 */
export type ImportAmountMode = 'single' | 'split' | 'in-out';

/** Which column fills which field. */
export type ImportMapping = {
  date: string | null;
  payee: string | null;
  notes: string | null;
  category: string | null;
  amount: string | null;
  inflow: string | null;
  outflow: string | null;
  inOut: string | null;
};

/** What was chosen for one account in the import dialog. Remembered per account. */
export type ImportSettings = {
  fileOptions: ParseFileOptions;
  mapping: ImportMapping | null;
  dateFormat: ImportDateFormat | null;
  amountMode: ImportAmountMode;
  /** The value in the `inOut` column that means money out. */
  outValue: string;
  flipAmount: boolean;
  multiplier: number;
  reimportDeleted: boolean;
  importNotes: boolean;
};

export type PayeeNameNormalization = 'original' | 'title-case';

export type ImportTransactionsOptions = {
  defaultCleared?: boolean;
  /** Work out the result and change nothing. */
  dryRun?: boolean;
  /** Bring back transactions that were imported before and then deleted. */
  reimportDeleted?: boolean;
  payeeNameNormalization?: PayeeNameNormalization;
};

export type ImportCandidate = NewTransaction & {
  /** Add it even when it looks like one that exists. */
  forceAddTransaction?: boolean;
  /** Leave it out, but let it take part in the matching. */
  skipTransaction?: boolean;
  /**
   * The category that someone picked for it, or `null` for none. When it is
   * added, this goes before what the rules say, and the budget learns from it.
   * Not in `@actual-app/api`.
   */
  pickedCategory?: string | null;
};

/** A new transaction the way it is added: after the rules, with its names. */
export type ImportedFields = Pick<
  Transaction,
  'date' | 'amount' | 'payee' | 'category' | 'notes' | 'cleared'
> & {
  /** Also the name of a payee this import makes, whose `payee` is `null`. */
  payee_name: string | null;
};

/** Only the fields that get another value. */
export type ImportChanges = Partial<
  Omit<ImportedFields, 'amount'> &
    Pick<Transaction, 'imported_id' | 'imported_payee'>
>;

/** What happens to one imported transaction, in the order they were given. */
export type ImportOutcome =
  | { status: 'new'; transaction: ImportedFields }
  | { status: 'updates'; existing: Transaction; changes: ImportChanges }
  /** Already there, and nothing about it would change. */
  | { status: 'unchanged'; existing: Transaction }
  /** Matches a reconciled transaction, which stays as it is. */
  | { status: 'locked'; existing: Transaction }
  /** Imported before and then deleted. */
  | { status: 'deleted' }
  | { status: 'skipped' };

export type ImportTransactionsResult = {
  /** In the order of the outcomes that are `new`. */
  added: string[];
  updated: string[];
  outcomes: ImportOutcome[];
};
