import { describe, expect, it } from 'vitest';

import { changeRepeats, datesFrom, toRecurrence } from './scheduleDates';

import type { RecurConfig } from '@/data';

describe('scheduleDates', () => {
  it('shows the next date but keeps counting from the start', () => {
    const dates = datesFrom(
      { frequency: 'monthly', start: '2026-01-31' },
      '2027-01-31',
    );
    expect(dates).toMatchObject({ date: '2027-01-31', repeats: 'monthly' });
    expect(toRecurrence(dates)).toMatchObject({ start: '2026-01-31' });
    expect(toRecurrence({ ...dates, date: '2027-02-15' })).toMatchObject({
      start: '2027-02-15',
    });
  });

  it('keeps everything a custom recurrence says', () => {
    const custom: RecurConfig = {
      frequency: 'monthly',
      interval: 2,
      patterns: [
        { type: 'FR', value: -1 },
        { type: 'day', value: 15 },
      ],
      skipWeekend: true,
      weekendSolveMode: 'before',
      start: '2026-03-01',
      endMode: 'after_n_occurrences',
      endOccurrences: 6,
    };
    expect(toRecurrence(datesFrom(custom, '2026-05-15'))).toEqual(custom);
  });

  it('starts custom from what was chosen before', () => {
    const weekly = datesFrom({
      frequency: 'weekly',
      interval: 2,
      start: '2026-12-27',
    });
    expect(changeRepeats(weekly, 'custom').custom).toMatchObject({
      frequency: 'weekly',
      interval: 2,
      days: [],
    });
  });

  it('is not a recurrence when it ends before it starts', () => {
    const dates = changeRepeats(
      datesFrom({ frequency: 'monthly', start: '2026-12-27' }),
      'custom',
    );
    expect(
      toRecurrence({
        ...dates,
        custom: { ...dates.custom, ends: 'on_date', endDate: '2026-12-01' },
      }),
    ).toBeNull();
  });
});
