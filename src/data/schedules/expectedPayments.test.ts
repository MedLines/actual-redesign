import { describe, expect, it } from 'vitest';

import { expectedPayments } from './expectedPayments';
import type { ScheduleWithStatus } from './upcoming';

const rent: ScheduleWithStatus = {
  id: 'rent',
  name: 'Rent',
  rule: 'rule',
  next_date: '2027-01-01',
  completed: false,
  posts_transaction: false,
  payee: 'landlord',
  account: 'checking',
  amount: -800,
  amountOp: 'is',
  date: { frequency: 'monthly', start: '2026-01-01' },
  dateOp: 'is',
  category: null,
  notes: null,
  custom_upcoming_length: null,
  status: 'scheduled',
};

const read = (schedules: ScheduleWithStatus[], until: string) =>
  expectedPayments({
    schedules,
    transactions: [
      { account: 'checking', date: '2026-12-01', amount: 1000 },
      { account: 'checking', date: '2027-01-15', amount: 50 },
    ],
    transferAccountOf: payee => (payee === 'to-savings' ? 'savings' : null),
    today: '2026-12-26',
    until,
  }).map(({ schedule, date, status, balanceAfter }) => [
    schedule,
    date,
    status,
    balanceAfter,
  ]);

describe('expectedPayments', () => {
  it('counts down what is left, with what was entered ahead', () => {
    expect(read([rent], '2027-02-01')).toEqual([
      ['rent', '2027-01-01', 'scheduled', 200],
      ['rent', '2027-02-01', 'scheduled', -550],
    ]);
  });

  it('counts a transfer in both accounts', () => {
    const saving = { ...rent, id: 'saving', payee: 'to-savings', amount: -100 };
    const fee = {
      ...rent,
      id: 'fee',
      account: 'savings',
      amount: -30,
      date: '2027-01-02',
      next_date: '2027-01-02',
    };
    expect(read([fee, saving], '2027-01-31')).toEqual([
      ['saving', '2027-01-01', 'scheduled', 900],
      ['fee', '2027-01-02', 'scheduled', 70],
    ]);
  });

  it('has the missed ones, and leaves out what is paid or completed', () => {
    const once = { ...rent, date: '2026-12-20', next_date: '2026-12-20' };
    expect(
      read(
        [
          { ...once, id: 'late', status: 'missed' },
          { ...once, id: 'done', status: 'completed' },
          { ...once, id: 'paid', status: 'paid' },
        ],
        '2027-01-31',
      ),
    ).toEqual([['late', '2026-12-20', 'missed', 200]]);
  });
});
