/**
 * What is read from a budget of the YNAB API. Amounts are thousandths of a
 * unit. Described at https://api.ynab.com/papi/open_api_spec.yaml.
 */
export type Ynab5Budget = {
  name?: string;
  budget_name?: string;
  accounts: Ynab5Account[];
  payees: Ynab5Payee[];
  payee_locations: Ynab5Entity[];
  category_groups: Ynab5CategoryGroup[];
  categories: Ynab5Category[];
  months: Ynab5Month[];
  transactions: Ynab5Transaction[];
  subtransactions: Ynab5Subtransaction[];
  scheduled_transactions: Ynab5ScheduledTransaction[];
  scheduled_subtransactions: Ynab5ScheduledSubtransaction[];
};

type Ynab5Entity = { id: string; deleted?: boolean };

type Ynab5Account = Ynab5Entity & {
  name: string;
  on_budget: boolean;
  closed: boolean;
  note?: string | null;
};

type Ynab5Payee = Ynab5Entity & {
  name: string;
  /** Set for the payee that stands for an account. */
  transfer_account_id?: string | null;
};

export type Ynab5CategoryGroup = Ynab5Entity & {
  name: string;
  hidden: boolean;
  note?: string | null;
};

export type Ynab5Category = Ynab5Entity & {
  category_group_id: string;
  name: string;
  hidden: boolean;
  note?: string | null;
  budgeted: number;
  goal_type?: string | null;
};

type Ynab5Month = {
  /** The first day of the month. */
  month: string;
  note?: string | null;
  deleted?: boolean;
  categories: Ynab5Category[];
};

/** What transactions, scheduled ones and the parts of both have in common. */
export type Ynab5Part = Ynab5Entity & {
  amount: number;
  memo?: string | null;
  payee_id?: string | null;
  category_id?: string | null;
  transfer_account_id?: string | null;
};

export type Ynab5Flag = {
  flag_color?: string | null;
  flag_name?: string | null;
};

export type Ynab5Transaction = Ynab5Part &
  Ynab5Flag & {
    date: string;
    account_id: string;
    cleared: 'cleared' | 'uncleared' | 'reconciled';
    import_id?: string | null;
    /** Missing when the other half is a part of a split. */
    transfer_transaction_id?: string | null;
  };

export type Ynab5Subtransaction = Ynab5Part & { transaction_id: string };

export type Ynab5ScheduledTransaction = Ynab5Part &
  Ynab5Flag & {
    account_id: string;
    date_first: string;
    date_next: string;
    frequency: string;
  };

export type Ynab5ScheduledSubtransaction = Ynab5Part & {
  scheduled_transaction_id: string;
};
