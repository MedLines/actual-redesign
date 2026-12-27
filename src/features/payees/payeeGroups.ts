import type { PayeeWithTotals } from './usePayeeTotals';

import type { TableSort } from '@/design-system';
import { fullBarAmount, shareOfBar } from '@/features/shared';

export type PayeeGroupId = 'favourites' | 'paid' | 'income' | 'unused';

export type PayeeInGroup = PayeeWithTotals & {
  /** How long its bar is beside the others of its group, from 0 to 1. */
  share: number;
};

export type PayeeGroup = {
  id: PayeeGroupId;
  payees: PayeeInGroup[];
  total: number;
};

const groupOrder: readonly PayeeGroupId[] = [
  'favourites',
  'paid',
  'income',
  'unused',
];

function groupOf({ favorite, count, total }: PayeeWithTotals): PayeeGroupId {
  if (favorite) return 'favourites';
  if (count === 0) return 'unused';
  return total > 0 ? 'income' : 'paid';
}

function compareBy({ columnId, direction }: TableSort) {
  const turn = direction === 'asc' ? 1 : -1;
  return (a: PayeeWithTotals, b: PayeeWithTotals): number => {
    const byName = a.name.localeCompare(b.name);
    if (columnId === 'name') return turn * byName;
    const difference =
      columnId === 'count'
        ? a.count - b.count
        : Math.abs(a.total) - Math.abs(b.total);
    return turn * difference || byName;
  };
}

export function groupPayees(
  payees: readonly PayeeWithTotals[],
  sort: TableSort,
): PayeeGroup[] {
  const sorted = [...payees].sort(compareBy(sort));
  return groupOrder.flatMap(id => {
    const members = sorted.filter(payee => groupOf(payee) === id);
    if (members.length === 0) return [];
    const full = fullBarAmount(members.map(({ total }) => total));
    return {
      id,
      payees: members.map(payee => ({
        ...payee,
        share: shareOfBar(payee.total, full),
      })),
      total: members.reduce((sum, { total }) => sum + total, 0),
    };
  });
}
