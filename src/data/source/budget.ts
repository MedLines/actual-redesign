import type { BudgetMonth } from '../types';

export type BudgetAction =
  | 'copy-last-month'
  | 'set-zero'
  | 'set-3-month-average'
  | 'set-6-month-average'
  | 'set-12-month-average'
  /** Repeats this month's amount in every later month of the year. */
  | 'copy-until-year-end';

/** Stands in for a category where money has no job yet. */
export const TO_BUDGET = 'to-budget';

/** What a category would get from each way to fill it. */
export type BudgetSuggestions = {
  /** `null` when the month before has no budget for it. */
  lastMonth: number | null;
  average3: number;
  average6: number;
  average12: number;
};

export interface BudgetMonthSource {
  /** Every month that can be budgeted, at least a year past today. */
  getBudgetMonths(): Promise<string[]>;
  getBudgetMonth(month: string): Promise<BudgetMonth>;
  setBudgetAmount(
    month: string,
    categoryId: string,
    amount: number,
  ): Promise<void>;
  /** Counts for this month and every later one. */
  setBudgetCarryover(
    month: string,
    categoryId: string,
    flag: boolean,
  ): Promise<void>;
  /**
   * Adds to what is held, as far as there is money left. A negative amount
   * holds less, also when nothing is left. `false` when nothing can change.
   */
  holdBudgetForNextMonth(month: string, amount: number): Promise<boolean>;
  resetBudgetHold(month: string): Promise<void>;

  // Not in @actual-app/api yet

  /** Works out every amount again. */
  resetBudgetCache(): Promise<void>;
  /** The amounts that `applyBudgetAction` would write. */
  getBudgetSuggestions(
    month: string,
    categoryId: string,
  ): Promise<BudgetSuggestions>;
  /** For the given categories, or for every visible one. */
  applyBudgetAction(
    month: string,
    action: BudgetAction,
    categoryIds?: string[],
  ): Promise<void>;
  /**
   * Covers what `categoryId` overspent, as far as the money in `from` goes, and
   * adds a line about it to the month's note. `from` may be `TO_BUDGET`.
   */
  coverOverspending(
    month: string,
    categoryId: string,
    from: string,
    amount?: number,
  ): Promise<void>;
  /** Takes money back from a category when more was budgeted than there is. */
  coverOverbudgeted(
    month: string,
    from: string,
    amount?: number,
  ): Promise<void>;
  /** Gives money that has no job yet to a category. */
  transferAvailable(
    month: string,
    amount: number,
    categoryId: string,
  ): Promise<void>;
  /** Moves money between categories, or to `TO_BUDGET`, with a line in the note. */
  transferBudget(
    month: string,
    amount: number,
    from: string,
    to: string,
  ): Promise<void>;
}
