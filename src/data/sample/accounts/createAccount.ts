import type { Account, NewAccount, Payee } from '../../types';
import { createId } from '../collections';
import type { BudgetDocument } from '../document';
import { PayeeNames } from '../transactions/payeeNames';
import { TransactionEditor } from '../transactions/TransactionEditor';

/** The bank fields of an account that is not linked to one. */
export const notLinked = {
  account_sync_source: null,
  account_id: null,
  bankName: null,
  mask: null,
  balance_current: null,
  last_sync: null,
  bank_sync_status: null,
} satisfies Partial<Account>;

const STARTING_BALANCE = 'Starting Balance';
const STARTING_BALANCES = 'Starting Balances';

/** The income category for money an account starts with, if there is one. */
function startingCategory({ categories }: BudgetDocument): string | null {
  const income = categories.filter(({ is_income }) => is_income);
  const named = income.find(({ name }) => name === STARTING_BALANCES);
  return (named ?? income[0])?.id ?? null;
}

export function addStartingBalance(
  document: BudgetDocument,
  accountId: string,
  amount: number,
  date: string,
): BudgetDocument {
  const payees = new PayeeNames(document);
  const payee = payees.idFor(STARTING_BALANCE);
  const editor = new TransactionEditor(payees.addUsed(document, [payee]));
  editor.insert({
    account: accountId,
    date,
    amount,
    payee,
    category: startingCategory(document),
    notes: null,
    cleared: true,
    reconciled: false,
    imported_id: null,
    imported_payee: null,
    transfer_id: null,
    schedule: null,
    starting_balance_flag: true,
    is_parent: false,
    is_child: false,
    parent_id: null,
  });
  return editor.finish();
}

export function createAccount(
  document: BudgetDocument,
  id: string,
  { name, offbudget = false, account_group_id = null }: NewAccount,
  initialBalance: number,
  today: string,
): BudgetDocument {
  const account: Account = {
    id,
    name: name.trim(),
    offbudget,
    closed: false,
    account_group_id,
    last_reconciled: null,
    ...notLinked,
  };
  const transferPayee: Payee = {
    id: createId(),
    name: '',
    transfer_acct: id,
    favorite: false,
    learn_categories: true,
  };
  const created = {
    ...document,
    accounts: [...document.accounts, account],
    payees: [...document.payees, transferPayee],
  };
  return initialBalance === 0
    ? created
    : addStartingBalance(created, id, initialBalance, today);
}
