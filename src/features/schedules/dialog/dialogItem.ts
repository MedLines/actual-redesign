export type ScheduleDialogItem = {
  /** The schedule to change. Without it a new one is added. */
  scheduleId: string | null;
  /** The transactions a new schedule starts from. */
  transactionIds: string[];
  tab: 'details' | 'transactions';
};

const FROM = 'from:';
const TRANSACTIONS = 'transactions:';

/**
 * Reads the item in the address: the id of a schedule, `transactions:<id>` for
 * its transactions, or `from:<id>,<id>` for the transactions to start from.
 */
export function readScheduleItem(item: string | null): ScheduleDialogItem {
  if (item?.startsWith(FROM)) {
    return {
      scheduleId: null,
      transactionIds: item.slice(FROM.length).split(','),
      tab: 'details',
    };
  }
  if (item?.startsWith(TRANSACTIONS)) {
    return {
      scheduleId: item.slice(TRANSACTIONS.length),
      transactionIds: [],
      tab: 'transactions',
    };
  }
  return { scheduleId: item, transactionIds: [], tab: 'details' };
}
