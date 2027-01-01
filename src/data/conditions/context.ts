import type {
  Account,
  AccountGroup,
  CategoryGroup,
  FilterConditions,
  Payee,
  Transaction,
  TransactionFilter,
} from '../types';

/** The fields of a transaction that conditions look at. */
export type ConditionSubject = Pick<
  Transaction,
  | 'account'
  | 'date'
  | 'amount'
  | 'payee'
  | 'category'
  | 'notes'
  | 'cleared'
  | 'reconciled'
  | 'imported_payee'
  | 'transfer_id'
  | 'is_parent'
> & {
  /** What the whole split says, for one of its parts. */
  parentNotes?: string | null;
};

type AccountFacts = Pick<Account, 'name' | 'offbudget' | 'account_group_id'>;
type PayeeFacts = Pick<Payee, 'name' | 'transfer_acct'>;
type CategoryFacts = { name: string; group_id: string };

/** What ids stand for, so that conditions can compare names and groups. */
export type ConditionContext = {
  /**
   * A rule changes what it matches, so it stays away from missing values. A
   * filter shows transactions, so what has no payee does match "is not Lidl".
   */
  purpose: 'rule' | 'filter';
  accounts: ReadonlyMap<string, AccountFacts>;
  accountGroups: ReadonlyMap<string, string>;
  payees: ReadonlyMap<string, PayeeFacts>;
  categories: ReadonlyMap<string, CategoryFacts>;
  categoryGroups: ReadonlyMap<string, string>;
  savedFilters: ReadonlyMap<string, FilterConditions>;
};

type ConditionEntities = {
  accounts: readonly Account[];
  accountGroups: readonly AccountGroup[];
  payees: readonly Payee[];
  categoryGroups: readonly CategoryGroup[];
  savedFilters?: readonly TransactionFilter[];
};

function byId<Item extends { id: string }>(
  items: readonly Item[],
): Map<string, Item> {
  return new Map(items.map(item => [item.id, item]));
}

function namesById(
  items: readonly { id: string; name: string }[],
): Map<string, string> {
  return new Map(items.map(({ id, name }) => [id, name]));
}

export function createConditionContext(
  purpose: ConditionContext['purpose'],
  entities: ConditionEntities,
): ConditionContext {
  return {
    purpose,
    accounts: byId(entities.accounts),
    accountGroups: namesById(entities.accountGroups),
    payees: byId(entities.payees),
    categories: byId(
      entities.categoryGroups.flatMap(({ categories }) => categories),
    ),
    categoryGroups: namesById(entities.categoryGroups),
    savedFilters: byId(entities.savedFilters ?? []),
  };
}
