import type { RuleAction } from '../types';

/** The formula or template that works a value out, `null` for a plain value. */
export function calculationOf(action: RuleAction): string | null {
  if (action.op !== 'set') return null;
  return action.options?.formula || action.options?.template || null;
}
