export type BudgetSourceErrorCode =
  | 'not-found'
  | 'no-budget-open'
  | 'invalid-value'
  | 'duplicate-name'
  /** The account still has money that needs an account to go to. */
  | 'balance-not-zero'
  /** The category is in use and needs one to take its place. */
  | 'transfer-category-required'
  | 'last-income-group'
  | 'rule-in-use'
  | 'cannot-merge'
  | 'cannot-link-transfer'
  | 'invalid-file'
  | 'wrong-password'
  | 'encryption-locked'
  | 'server-unreachable'
  | 'not-supported'
  /** The change could not be kept, and is taken back. */
  | 'not-saved'
  /** The browser has no room left. */
  | 'no-room'
  /** Another tab has the budget open. */
  | 'budget-in-use'
  /** Another tab asked for it, and has it now. */
  | 'budget-moved'
  /** The other tab was asked for it and did not let go. */
  | 'tab-not-answering';

/** A write or read that was refused, with a code a screen can explain. */
export class BudgetSourceError extends Error {
  override name = 'BudgetSourceError';

  constructor(
    readonly code: BudgetSourceErrorCode,
    message: string,
  ) {
    super(message);
  }
}
