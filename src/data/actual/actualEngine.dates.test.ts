// @vitest-environment node
import { beforeAll, describe, expect, it } from 'vitest';

import { firstDates } from '../schedules/recurrence';
import type { RecurConfig } from '../types';

import type { Engine } from './engine';
import { startNodeEngine } from './startNodeEngine';

import { fromDate } from '@/lib/dates';

const day = (value: number) => ({ type: 'day' as const, value });
const monthly = (start: string, rest: Partial<RecurConfig> = {}) => ({
  ...{ frequency: 'monthly' as const, start },
  ...rest,
});

/** Our own code works out the dates, also for a budget from Actual. */
describe('The dates of a schedule', () => {
  let engine: Engine;

  beforeAll(async () => {
    engine = await startNodeEngine();
  });

  it.each<[string, RecurConfig]>([
    ['day 29', monthly('2026-08-29')],
    ['day 30', monthly('2026-08-30')],
    ['day 31', monthly('2026-08-31')],
    ['day 30, every 2 months', monthly('2026-12-30', { interval: 2 })],
    ['day 31, every 3 months', monthly('2026-08-31', { interval: 3 })],
    ['days 30 and 31', monthly('2026-08-01', { patterns: [day(30), day(31)] })],
    [
      'day 29, the last day and a Friday',
      monthly('2026-08-01', {
        patterns: [day(29), day(-1), { type: 'FR', value: 2 }],
      }),
    ],
    [
      'day 31, 40 times',
      monthly('2026-08-31', {
        ...{ endMode: 'after_n_occurrences', endOccurrences: 40 },
      }),
    ],
    ['February 29', { frequency: 'yearly', start: '2024-02-29' }],
  ])('are the ones of Actual on %s', async (_, config) => {
    const count = 60;
    const theirs = await engine.send('schedule/get-upcoming-dates', {
      config,
      count,
    });
    expect(theirs.length).toBeGreaterThan(9);
    expect(firstDates(config, fromDate(new Date()), count)).toEqual(theirs);
  });
});
