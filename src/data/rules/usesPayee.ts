import type { NewRule } from '../types';

/** Whether a condition or an action of the rule names the payee. */
export function usesPayee(
  { conditions, actions }: NewRule,
  payeeId: string,
): boolean {
  return [...conditions, ...actions].some(item => {
    if (!('field' in item) || item.field !== 'payee') return false;
    return Array.isArray(item.value)
      ? item.value.includes(payeeId)
      : item.value === payeeId;
  });
}
