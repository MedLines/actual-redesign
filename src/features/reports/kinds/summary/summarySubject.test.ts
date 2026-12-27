import { describe, expect, it, vi } from 'vitest';

import {
  conditionsOfSubject,
  readSubject,
  withSubject,
} from './summarySubject';

import type { RuleCondition } from '@/data';

const lidl: RuleCondition = { field: 'payee', op: 'is', value: 'lidl' };

describe('what a number is about', () => {
  it.each(['everything', 'spending', 'income', 'category/rent'] as const)(
    'keeps %s apart from the filters',
    subject => {
      expect(readSubject([...conditionsOfSubject(subject), lidl])).toEqual({
        subject,
        own: [lidl],
      });
    },
  );

  it('keeps the subject when the filters change', () => {
    const onChange = vi.fn();
    withSubject(
      'spending',
      onChange,
    )({ conditions: [lidl], conditionsOp: 'and' });
    expect(onChange).toHaveBeenCalledWith({
      conditions: [...conditionsOfSubject('spending'), lidl],
      conditionsOp: 'and',
    });
  });
});
