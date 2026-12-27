export type Payee = {
  id: string;
  /** For a transfer payee this is the name of its account. */
  name: string;
  /** The account this payee moves money to, or `null` for an ordinary payee. */
  transfer_acct: string | null;
  favorite: boolean;
  /** Whether categories picked for this payee turn into rules. */
  learn_categories: boolean;
};

export type NewPayee = Pick<Payee, 'name'>;

export type PayeeUpdate = Partial<
  Pick<Payee, 'name' | 'favorite' | 'learn_categories'>
>;

export type PayeeUsage = {
  payeeId: string;
  /** A split counts once for each payee its parts have. */
  transactionCount: number;
  ruleCount: number;
};
