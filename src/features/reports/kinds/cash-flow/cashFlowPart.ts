import {
  isTransfer,
  moneyIn,
  moneyOut,
  transactionsBehind,
} from '../../shared/transactionsBehind';

import type { FilterConditions } from '@/data';

type CashFlowPart = {
  filters: Partial<FilterConditions>;
  part: 'income' | 'expenses' | 'transfers';
  /** Days or months. */
  start?: string;
  end?: string;
};

const conditionsOf = {
  income: [moneyIn, isTransfer(false)],
  expenses: [moneyOut, isTransfer(false)],
  transfers: [isTransfer(true)],
};

/** The address of the transactions behind one bar or one total. */
export function cashFlowPart({ part, ...rest }: CashFlowPart) {
  return transactionsBehind({ ...rest, conditions: conditionsOf[part] });
}
