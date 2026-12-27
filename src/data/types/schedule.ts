import type { NumberRange, RuleCondition } from './rule';

export type RecurPattern = {
  /** The day of the month, or which weekday of the month. -1 is the last. */
  value: number;
  type: 'SU' | 'MO' | 'TU' | 'WE' | 'TH' | 'FR' | 'SA' | 'day';
};

export type RecurFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export type RecurConfig = {
  frequency: RecurFrequency;
  interval?: number;
  patterns?: RecurPattern[];
  skipWeekend?: boolean;
  weekendSolveMode?: 'before' | 'after';
  start: string;
  endMode?: 'never' | 'after_n_occurrences' | 'on_date';
  endOccurrences?: number;
  endDate?: string;
};

export type ScheduleAmountOp = 'is' | 'isapprox' | 'isbetween';

export type Schedule = {
  id: string;
  name: string | null;
  /** The rule that links matching transactions to this schedule. */
  rule: string;
  next_date: string;
  completed: boolean;
  /** Whether the transaction is added by itself when it is due. */
  posts_transaction: boolean;
  payee: string | null;
  account: string | null;
  amount: number | NumberRange;
  amountOp: ScheduleAmountOp;
  /** One day, or a recurrence. */
  date: string | RecurConfig;
  /** Whether a payment up to two days early still counts for its date. */
  dateOp: 'is' | 'isapprox';
  /** What its rule sets on the transaction, as are the `notes`. */
  category: string | null;
  notes: string | null;
  /** Overrides the budget's upcoming length. See `UpcomingLength`. */
  custom_upcoming_length: string | null;
};

export type NewSchedule = Pick<Schedule, 'date'> &
  Partial<Omit<Schedule, 'id' | 'rule' | 'next_date' | 'completed' | 'date'>>;

export type ScheduleUpdate = Partial<Omit<Schedule, 'id' | 'rule'>>;

export type ScheduleStatus =
  | 'completed'
  | 'paid'
  | 'due'
  | 'upcoming'
  | 'missed'
  | 'scheduled';

/** A repeating payment found in past transactions. */
export type DiscoveredSchedule = {
  id: string;
  account: string;
  payee: string;
  amount: number;
  date: RecurConfig;
  conditions: RuleCondition[];
};
