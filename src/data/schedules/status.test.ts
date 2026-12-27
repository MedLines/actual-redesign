import { describe, expect, it } from 'vitest';

import type { Schedule } from '../types';

import { paymentWindowStart, scheduleStatus, upcomingDays } from './status';
import { upcomingTransactions, withStatus } from './upcoming';

const today = '2026-12-26';
const schedule: Schedule = {
  id: 'rent',
  name: 'Rent',
  rule: 'rule',
  next_date: '2026-12-28',
  completed: false,
  posts_transaction: false,
  payee: 'landlord',
  account: 'checking',
  amount: -100_000,
  amountOp: 'is',
  date: { frequency: 'weekly', start: '2026-12-28' },
  dateOp: 'isapprox',
  category: null,
  notes: null,
  custom_upcoming_length: null,
};

describe('upcomingDays', () => {
  it.each([
    ['7', 7],
    ['currentMonth', 5],
    ['oneMonth', 31],
    ['3-day', 3],
    ['2-week', 14],
    ['1-month', 32],
  ])('%s is %i days', (length, days) => {
    expect(upcomingDays(length, today)).toBe(days);
  });
});

describe('scheduleStatus', () => {
  it('goes by the next date', () => {
    const on = (next_date: string) =>
      scheduleStatus({ ...schedule, next_date }, false, today);
    expect(on('2026-12-25')).toBe('missed');
    expect(on('2026-12-26')).toBe('due');
    expect(on('2027-01-02')).toBe('upcoming');
    expect(on('2027-01-03')).toBe('scheduled');
  });

  it('uses the length of the schedule before the one of the budget', () => {
    const later = { ...schedule, next_date: '2027-01-08' };
    expect(scheduleStatus(later, false, today, '14')).toBe('upcoming');
    expect(
      scheduleStatus(
        { ...later, custom_upcoming_length: '3' },
        false,
        today,
        '14',
      ),
    ).toBe('scheduled');
  });
});

describe('paymentWindowStart', () => {
  it('counts a payment up to two days early', () => {
    expect(paymentWindowStart(schedule, '2026-12-28')).toBe('2026-12-26');
  });

  it('is exact for exact dates and for schedules that post by themselves', () => {
    expect(
      paymentWindowStart({ ...schedule, dateOp: 'is' }, '2026-12-28'),
    ).toBe('2026-12-28');
    expect(
      paymentWindowStart(
        { ...schedule, posts_transaction: true },
        '2026-12-28',
      ),
    ).toBe('2026-12-28');
  });

  it('does not reach the date before', () => {
    const daily = {
      ...schedule,
      date: { frequency: 'daily' as const, start: '2026-12-01' },
    };
    expect(paymentWindowStart(daily, '2026-12-28')).toBe('2026-12-28');
  });
});

describe('upcomingTransactions', () => {
  it('shows every date in reach, without the one that is paid', () => {
    const upcoming = (payments: { schedule: string; date: string }[]) =>
      upcomingTransactions(
        withStatus([schedule], payments, today, '14'),
        today,
        '14',
      ).map(({ date }) => date);

    expect(upcoming([])).toEqual(['2027-01-04', '2026-12-28']);
    expect(upcoming([{ schedule: 'rent', date: '2026-12-27' }])).toEqual([
      '2027-01-04',
    ]);
  });
});
