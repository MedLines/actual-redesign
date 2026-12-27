import { datesBetween, isRecurring } from '../schedules/recurrence';
import type { NumberRange, RecurConfig, RuleCondition } from '../types';

import { addDays } from '@/lib/dates';

export type ConditionOn<Field extends RuleCondition['field']> = Extract<
  RuleCondition,
  { field: Field }
>;

/** What "is about" allows around an amount. */
export function approximateThreshold(amount: number): number {
  return Math.round(Math.abs(amount) * 0.075);
}

function matchesDay(
  day: string,
  value: string | RecurConfig,
  isApproximate: boolean,
): boolean {
  const reach = isApproximate ? 2 : 0;
  if (isRecurring(value)) {
    const dates = datesBetween(
      value,
      addDays(day, -reach),
      addDays(day, reach),
    );
    return dates.length > 0;
  }
  if (isApproximate) {
    return day >= addDays(value, -reach) && day <= addDays(value, reach);
  }
  // A month or a year is the start of every day in it.
  return value.length === 10 ? day === value : day.startsWith(`${value}-`);
}

export function matchesDate(
  day: string,
  condition: ConditionOn<'date'>,
): boolean {
  switch (condition.op) {
    case 'is':
    case 'isapprox':
      return matchesDay(day, condition.value, condition.op === 'isapprox');
    case 'isbetween': {
      const { num1, num2 } = condition.value;
      return num1 < num2
        ? day >= num1 && day <= num2
        : day >= num2 && day <= num1;
    }
    case 'gt':
      return day > condition.value;
    case 'gte':
      return day >= condition.value;
    case 'lt':
      return day < condition.value;
    case 'lte':
      return day <= condition.value;
  }
}

function isWithin(amount: number, { num1, num2 }: NumberRange): boolean {
  return amount >= Math.min(num1, num2) && amount <= Math.max(num1, num2);
}

export function matchesAmount(
  signedAmount: number,
  condition: ConditionOn<'amount'>,
): boolean {
  const { inflow, outflow } = condition.options ?? {};
  if ((outflow && signedAmount > 0) || (inflow && signedAmount < 0)) {
    return false;
  }
  const amount = outflow ? -signedAmount : signedAmount;
  switch (condition.op) {
    case 'is':
      return amount === condition.value;
    case 'isapprox':
      return (
        Math.abs(amount - condition.value) <=
        approximateThreshold(condition.value)
      );
    case 'isbetween':
      return isWithin(amount, condition.value);
    case 'gt':
      return amount > condition.value;
    case 'gte':
      return amount >= condition.value;
    case 'lt':
      return amount < condition.value;
    case 'lte':
      return amount <= condition.value;
  }
}
