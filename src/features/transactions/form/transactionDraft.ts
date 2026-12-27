import type {
  NewSubtransaction,
  NewTransaction,
  SubtransactionUpdate,
  Transaction,
  TransactionUpdate,
} from '@/data';
import { sum } from '@/lib/money';

/** Which way the money goes. */
export type Direction = 'payment' | 'deposit';

export type PartDraft = {
  /** Its place in the form, also before it is saved. */
  key: string;
  /** Set when the part is already in the budget. */
  id?: string;
  /** `null` is the payee of the whole. */
  payeeId: string | null;
  categoryId: string | null;
  notes: string;
  /** Positive in the direction of the whole, negative for money that came back. */
  amount: number | null;
};

/** A transaction while it is typed. */
export type TransactionDraft = {
  accountId: string | null;
  date: string;
  payeeId: string | null;
  categoryId: string | null;
  notes: string;
  direction: Direction;
  /** Positive in its direction. */
  amount: number | null;
  cleared: boolean;
  /** The schedule a rule found for it. */
  scheduleId: string | null;
  /** Empty when it is not split. */
  parts: PartDraft[];
};

/** From positive in a direction to what the budget keeps, and back. */
export const signed = (cents: number, direction: Direction) =>
  direction === 'deposit' ? cents : 0 - cents;

export function newPart(part: Partial<PartDraft> = {}): PartDraft {
  return {
    key: crypto.randomUUID(),
    payeeId: null,
    categoryId: null,
    notes: '',
    amount: null,
    ...part,
  };
}

export function newDraft(
  known: Pick<TransactionDraft, 'accountId' | 'date'> &
    Partial<TransactionDraft>,
): TransactionDraft {
  return {
    payeeId: null,
    categoryId: null,
    notes: '',
    direction: 'payment',
    amount: null,
    cleared: false,
    scheduleId: null,
    parts: [],
    ...known,
  };
}

export function draftOf(transaction: Transaction): TransactionDraft {
  const { amount, subtransactions } = transaction;
  const direction: Direction = amount > 0 ? 'deposit' : 'payment';
  return {
    accountId: transaction.account,
    date: transaction.date,
    payeeId: transaction.payee,
    categoryId: transaction.category,
    notes: transaction.notes ?? '',
    direction,
    amount: signed(amount, direction),
    cleared: transaction.cleared,
    scheduleId: transaction.schedule,
    parts: subtransactions.map(part => ({
      key: part.id,
      id: part.id,
      payeeId: part.payee === transaction.payee ? null : part.payee,
      categoryId: part.category,
      notes: part.notes ?? '',
      amount: signed(part.amount, direction),
    })),
  };
}

/** What the parts do not account for yet. */
export function leftToSplit({ amount, parts }: TransactionDraft): number {
  return (amount ?? 0) - sum(parts.map(part => part.amount ?? 0));
}

/** Shares what is left over the parts without an amount, or over all of them. */
export function spreadRest(draft: TransactionDraft): TransactionDraft {
  const left = leftToSplit(draft);
  const isOpen = (part: PartDraft) => !part.amount;
  const count =
    draft.parts.filter(isOpen).length || Math.max(draft.parts.length, 1);
  const takesShare = draft.parts.some(isOpen) ? isOpen : () => true;
  const share = Math.trunc(left / count);
  let remainder = left - share * count;
  return {
    ...draft,
    parts: draft.parts.map(part => {
      if (!takesShare(part)) return part;
      const extra = Math.sign(remainder);
      remainder -= extra;
      return { ...part, amount: (part.amount ?? 0) + share + extra };
    }),
  };
}

const partFields = (
  part: PartDraft,
  whole: TransactionDraft,
): NewSubtransaction => ({
  amount: signed(part.amount ?? 0, whole.direction),
  payee: part.payeeId ?? whole.payeeId,
  category: part.categoryId,
  notes: part.notes.trim() || null,
});

const wholeFields = (draft: TransactionDraft) => ({
  date: draft.date,
  amount: signed(draft.amount ?? 0, draft.direction),
  payee: draft.payeeId,
  category: draft.parts.length > 0 ? null : draft.categoryId,
  notes: draft.notes.trim() || null,
  cleared: draft.cleared,
});

export function toNewTransaction(draft: TransactionDraft): NewTransaction {
  return {
    ...wholeFields(draft),
    schedule: draft.scheduleId,
    subtransactions: draft.parts.map(part => partFields(part, draft)),
  };
}

export function toTransactionUpdate(
  draft: TransactionDraft,
  before: Transaction,
): TransactionUpdate {
  const subtransactions: SubtransactionUpdate[] = draft.parts.map(part => ({
    ...partFields(part, draft),
    ...(part.id ? { id: part.id } : {}),
  }));
  const isOrWasSplit = before.is_parent || subtransactions.length > 0;
  return {
    ...wholeFields(draft),
    account: draft.accountId ?? before.account,
    ...(isOrWasSplit ? { subtransactions } : {}),
  };
}
