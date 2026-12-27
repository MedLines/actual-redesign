import type { ReportBalanceType } from '../types';

import { sum } from '@/lib/money';

export type ReportAmounts = {
  deposits: number;
  /** Zero or negative. */
  payments: number;
  net: number;
  /** What the report asks for: positive, except for a negative net. */
  value: number;
};

export function amountsOf(
  amounts: readonly number[],
  balanceType: ReportBalanceType,
): ReportAmounts {
  const deposits = sum(amounts.filter(amount => amount > 0));
  const payments = sum(amounts.filter(amount => amount < 0));
  const net = deposits + payments;
  return {
    deposits,
    payments,
    net,
    value: valueOf({ deposits, payments, net }, balanceType),
  };
}

function valueOf(
  { deposits, payments, net }: Omit<ReportAmounts, 'value'>,
  balanceType: ReportBalanceType,
): number {
  switch (balanceType) {
    case 'Payment':
      return 0 - payments;
    case 'Deposit':
      return deposits;
    case 'Net':
    case 'Budgeted':
      return net;
    case 'Net Payment':
      return Math.max(0, 0 - net);
    case 'Net Deposit':
      return Math.max(0, net);
  }
}

/** Whether there is something to show. A net of zero may hide a lot. */
export function hasAmounts(
  { deposits, payments, value }: ReportAmounts,
  balanceType: ReportBalanceType,
): boolean {
  return balanceType === 'Net' || balanceType === 'Budgeted'
    ? deposits !== 0 || payments !== 0
    : value !== 0;
}
