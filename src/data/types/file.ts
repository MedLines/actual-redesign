/**
 * `local`: only on this device. `remote`: on the server, not downloaded.
 * `synced`: both. `detached`: synced once, but the server no longer has it.
 * `broken`: its sync data is damaged. `unknown`: the server cannot be reached.
 * `from-actual`: a copy of a budget from Actual, on this device.
 */
export type BudgetFileState =
  | 'local'
  | 'remote'
  | 'synced'
  | 'detached'
  | 'broken'
  | 'unknown'
  | 'from-actual';

export type BudgetFileUser = {
  userId: string;
  displayName: string;
  owner: boolean;
};

export type BudgetFile = {
  /** `null` for a file that is only on the server. */
  id: string | null;
  /** `null` for a file that is only on this device. */
  cloudFileId: string | null;
  groupId: string | null;
  name: string;
  state: BudgetFileState;
  /** `null` when the file is not encrypted. */
  encryptKeyId: string | null;
  /** Whether this device has the key of an encrypted file. */
  hasKey: boolean;
  owner: string | null;
  usersWithAccess: BudgetFileUser[];
  /** One that came with the app, and not with the person who uses it. */
  isSample?: boolean;
};

export type NewBudgetFile = {
  name: string;
  /** Keep it on this device even when a server is connected. */
  localOnly?: boolean;
  budgetType?: 'envelope' | 'tracking';
};

export type ImportSourceType = 'actual' | 'ynab4' | 'ynab5';

/** How many of each came in with an imported budget. */
export type ImportedCounts = {
  accounts: number;
  categoryGroups: number;
  categories: number;
  /** Without the payees that stand for an account. */
  payees: number;
  /** A split counts as one. */
  transactions: number;
  budgetMonths: number;
  rules: number;
  schedules: number;
  tags: number;
};

/**
 * `deleted`: it was deleted before, and the file still lists it.
 * `account-deleted`: its account was. `built-in`: a category YNAB needs for
 * itself, such as the ones that pay credit cards. `hidden`: in YNAB's own group
 * of hidden categories. `empty`: a group without categories. `incomplete`: a
 * schedule without an account or payee that came in. `not-supported`: this app
 * has no place for it yet.
 */
export type LeftOutReason =
  | 'deleted'
  | 'account-deleted'
  | 'built-in'
  | 'hidden'
  | 'empty'
  | 'incomplete'
  | 'not-supported';

export type LeftOut = {
  what:
    | keyof ImportedCounts
    | 'bankLinks'
    | 'goals'
    | 'payeeLocations'
    | 'reportCards';
  reason: LeftOutReason;
  count: number;
};

export type ImportedBudget = {
  id: string;
  name: string;
  counts: ImportedCounts;
  /** What the file had and the budget does not. */
  leftOut: LeftOut[];
  /** An earlier copy of the same budget made room for it. */
  hasReplaced?: boolean;
  /** An earlier copy was changed here, so it is still in the list. */
  hasKept?: boolean;
};

export type Backup = {
  id: string;
  /** Milliseconds since 1970. */
  createdAt: number;
};
