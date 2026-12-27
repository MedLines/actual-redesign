import type { ExpectedPayment, ScheduleWithStatus } from '@/data';

/** One schedule in the list, with the date it is paid next. */
export type ScheduleRowData = {
  id: string;
  schedule: ScheduleWithStatus;
  /** Its own name, or else who is paid. */
  name: string;
  /** Who is paid, when the schedule has a name of its own. */
  payeeName: string | null;
  accountName: string;
  repeats: string;
  date: string;
  status: ScheduleWithStatus['status'];
  /** Whole cents, below zero for a payment. The middle of a range. */
  amount: number;
  category: string | null;
  transferAccount: string | null;
  /** What its account holds once this and all before it is paid. */
  balanceAfter: number | null;
};

export type ScheduleSortColumn = 'date' | 'name' | 'payee' | 'account';

export type ScheduleSort = {
  column: ScheduleSortColumn;
  direction: 'asc' | 'desc';
};

export const scheduleSortColumns: readonly ScheduleSortColumn[] = [
  'date',
  'name',
  'payee',
  'account',
];

export function readScheduleSort(text: string | null | undefined) {
  const [name, direction] = text?.split(':') ?? [];
  const column = scheduleSortColumns.find(candidate => candidate === name);
  return {
    column: column ?? 'date',
    direction: column && direction === 'desc' ? 'desc' : 'asc',
  } satisfies ScheduleSort;
}

export function sortRows(
  rows: readonly ScheduleRowData[],
  { column, direction }: ScheduleSort,
): ScheduleRowData[] {
  const textOf = (row: ScheduleRowData) => {
    switch (column) {
      case 'date':
        return row.date;
      case 'name':
        return row.name;
      case 'payee':
        return row.payeeName ?? row.name;
      case 'account':
        return row.accountName;
    }
  };
  const turn = direction === 'asc' ? 1 : -1;
  return [...rows].sort(
    (a, b) =>
      turn * textOf(a).localeCompare(textOf(b)) ||
      a.date.localeCompare(b.date) ||
      b.amount - a.amount,
  );
}

/** Whether money leaves for good. A transfer stays yours. */
export function isPayment({
  amount,
  transferAccount,
}: Pick<ExpectedPayment, 'amount' | 'transferAccount'>): boolean {
  return amount < 0 && !transferAccount;
}

/** What goes out, above zero. */
export function sumOfPayments(
  payments: readonly Pick<ExpectedPayment, 'amount' | 'transferAccount'>[],
): number {
  return payments
    .filter(isPayment)
    .reduce((sum, { amount }) => sum - amount, 0);
}
