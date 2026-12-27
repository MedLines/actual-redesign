import { TO_BUDGET } from '../../source/budget';
import type { BudgetDocument } from '../document';

import { budgetedAmount, setCategoryBudget } from './actions';
import { readEnvelopeSheet } from './readMonth';

import { getCurrency } from '@/lib/currencies';
import { formatDay } from '@/lib/dates';
import { defaultMoneyFormat, formatMoney } from '@/lib/money';

const OVERBUDGETED = 'overbudgeted';

type Movement = { month: string; amount: number; from: string; to: string };

function placeName(document: BudgetDocument, place: string): string {
  if (place === TO_BUDGET) return 'To Budget';
  if (place === OVERBUDGETED) return 'Overbudgeted';
  return document.categories.find(({ id }) => id === place)?.name ?? place;
}

/** Keeps track in the note of the month, in Actual's own words. */
function noteMovement(
  document: BudgetDocument,
  { month, amount, from, to }: Movement,
  today: string,
): BudgetDocument {
  const id = `budget-${month}`;
  const { numberFormat = 'comma-dot', defaultCurrencyCode = '' } =
    document.preferences;
  const money = formatMoney(
    amount,
    {
      ...defaultMoneyFormat,
      numberFormat,
      currency: getCurrency(defaultCurrencyCode),
    },
    { symbol: false },
  );
  const line = `- Reassigned ${money} from ${placeName(document, from)} → ${placeName(document, to)} on ${formatDay(today, 'MMMM dd')}`;
  const existing = document.notes[id];
  return {
    ...document,
    notes: {
      ...document.notes,
      [id]: existing ? `${existing}\n${line}` : line,
    },
  };
}

function addToBudget(
  document: BudgetDocument,
  month: string,
  categoryId: string,
  amount: number,
): BudgetDocument {
  return setCategoryBudget(document, month, categoryId, {
    amount: budgetedAmount(document, month, categoryId) + amount,
  });
}

function available(
  document: BudgetDocument,
  month: string,
  place: string,
  today: string,
): number {
  const sheet = readEnvelopeSheet(document, month, today);
  return place === TO_BUDGET
    ? sheet.toBudget
    : (sheet.expenses.get(place)?.balance ?? 0);
}

/**
 * Covers as much of an overspent category as the source has. The four functions
 * here follow Actual's packages/loot-core/src/server/budget/actions.ts.
 */
export function coverOverspending(
  document: BudgetDocument,
  { month, to, from }: Omit<Movement, 'amount'>,
  today: string,
  amount?: number,
): BudgetDocument {
  const overspent = amount ?? -available(document, month, to, today);
  const covered = Math.min(overspent, available(document, month, from, today));
  if (covered <= 0) return document;
  const taken =
    from === TO_BUDGET
      ? document
      : addToBudget(document, month, from, -covered);
  return noteMovement(
    addToBudget(taken, month, to, covered),
    { month, amount: covered, from, to },
    today,
  );
}

export function coverOverbudgeted(
  document: BudgetDocument,
  { month, from }: Pick<Movement, 'month' | 'from'>,
  today: string,
  amount?: number,
): BudgetDocument {
  const missing = amount ?? -available(document, month, TO_BUDGET, today);
  const covered = Math.min(missing, available(document, month, from, today));
  if (covered <= 0) return document;
  return noteMovement(
    addToBudget(document, month, from, -covered),
    { month, amount: covered, from, to: OVERBUDGETED },
    today,
  );
}

export function transferAvailable(
  document: BudgetDocument,
  { month, amount, to }: Omit<Movement, 'from'>,
  today: string,
): BudgetDocument {
  const left = Math.max(0, available(document, month, TO_BUDGET, today));
  const moved = Math.max(0, Math.min(amount, left));
  return moved === 0 ? document : addToBudget(document, month, to, moved);
}

export function transferBudget(
  document: BudgetDocument,
  movement: Movement,
  today: string,
): BudgetDocument {
  const { month, amount, from, to } = movement;
  if (from === to || amount === 0) return document;
  const taken = addToBudget(document, month, from, -amount);
  const given =
    to === TO_BUDGET ? taken : addToBudget(taken, month, to, amount);
  return noteMovement(given, movement, today);
}
