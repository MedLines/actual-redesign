import { beforeEach, describe, expect, it } from 'vitest';

import type { NewSchedule } from '../../types';

import {
  add,
  find,
  type OpenEmptyBudget,
  setUpBudget,
  type TestBudget,
} from './testBudget';

import { addDays, addMonthsToDay } from '@/lib/dates';
import { addMonths, monthOf } from '@/lib/months';

export type ScheduleOptions = {
  /** `false` when due payments are left to whoever opens the budget next. */
  postsDuePayments?: boolean;
};

export function describeSchedules(
  open: OpenEmptyBudget,
  { postsDuePayments = true }: ScheduleOptions = {},
): void {
  describe('schedules', () => {
    let budget: TestBudget;
    let schedule: NewSchedule;
    beforeEach(async () => {
      budget = await setUpBudget(open);
      schedule = {
        name: 'Phone',
        account: budget.checking,
        payee: await budget.source.createPayee({ name: 'Phone company' }),
        amount: -2800,
        amountOp: 'is',
        date: { frequency: 'monthly', start: addDays(budget.today, -1) },
      };
    });

    const read = async (id: string) => {
      const schedules = await budget.source.getSchedules();
      const found = schedules.find(candidate => candidate.id === id);
      if (!found) throw new Error(`There is no schedule ${id}`);
      return found;
    };

    it('are paid by a transaction that matches, once', async () => {
      const { source, today, checking } = budget;
      const id = await source.createSchedule({
        ...schedule,
        date: { frequency: 'monthly', start: today },
      });
      const payment = await add(source, checking, {
        date: addDays(today, -1),
        amount: -2800,
        payee: schedule.payee,
      });
      expect((await find(source, payment)).schedule).toBe(id);
      expect(await source.getAccountBalance(checking)).toBe(-2800);
    });

    it('are paid by an imported transaction too', async () => {
      const { source, today, checking } = budget;
      const id = await source.createSchedule({ ...schedule, date: today });
      const { added } = await source.importTransactions(checking, [
        { date: today, amount: -2800, payee_name: 'PHONE COMPANY' },
      ]);
      expect((await find(source, added[0] ?? '')).schedule).toBe(id);
    });

    it.runIf(postsDuePayments)(
      'post by themselves when they are due',
      async () => {
        const { source, today, checking } = budget;
        const id = await source.createSchedule({
          ...schedule,
          date: { frequency: 'monthly', start: today },
          posts_transaction: true,
        });
        expect(await source.getAccountBalance(checking)).toBe(-2800);
        const [posted] = await source.getTransactions(checking);
        expect(posted).toMatchObject({ date: today, schedule: id });
      },
    );

    it.runIf(postsDuePayments)(
      'post every date that was missed, and stop at the last one',
      async () => {
        const { source, today, checking } = budget;
        const missed = [-1, -2, -3].map(days => addDays(today, days));
        const id = await source.createSchedule({
          ...schedule,
          date: {
            frequency: 'daily',
            start: addDays(today, -3),
            endMode: 'on_date',
            endDate: addDays(today, -1),
          },
        });
        await source.updateSchedule(id, {
          next_date: addDays(today, -3),
          posts_transaction: true,
        });
        await add(source, checking, { date: today, amount: -100 });
        const posted = (await source.getTransactions(checking)).filter(
          transaction => transaction.schedule === id,
        );
        expect(posted.map(({ date }) => date)).toEqual(missed);
      },
    );

    it.runIf(postsDuePayments).each([
      ['dates them back', { op: 'set', field: 'date', value: '2020-01-01' }],
      ['deletes them', { op: 'delete-transaction' }],
    ] as const)('post each date once when a rule %s', async (_, action) => {
      const { source, today, checking } = budget;
      await source.createRule({
        stage: null,
        conditionsOp: 'and',
        conditions: [
          { field: 'payee', op: 'is', value: schedule.payee ?? null },
        ],
        actions: [action],
      });
      const once = await source.createSchedule({
        ...schedule,
        name: 'Once',
        date: today,
        posts_transaction: true,
      });
      const monthly = await source.createSchedule({
        ...schedule,
        date: { frequency: 'monthly', start: addMonthsToDay(today, -2) },
      });
      await source.updateSchedule(monthly, {
        next_date: addMonthsToDay(today, -2),
        posts_transaction: true,
      });
      for (const amount of [-1, -2, -3]) {
        await add(source, checking, { date: today, amount });
      }
      const posted = (await source.getTransactions(checking)).filter(
        transaction => transaction.schedule !== null,
      );
      expect(posted).toHaveLength(action.op === 'set' ? 4 : 0);
      expect((await read(once)).completed).toBe(true);
      expect((await read(monthly)).next_date).toBe(addMonthsToDay(today, 1));
    });

    it('move on when a date is skipped or paid early', async () => {
      const { source, today, checking } = budget;
      // In every month, as a day that a month does not have is left out.
      const start = `${addMonths(monthOf(today), 1)}-03`;
      const id = await source.createSchedule({
        ...schedule,
        date: { frequency: 'monthly', start },
      });
      await source.skipNextDate(id);
      expect((await read(id)).next_date).toBe(addMonthsToDay(start, 1));
      await source.postScheduledTransaction(id, { today: true });
      expect((await read(id)).next_date).toBe(addMonthsToDay(start, 2));
      expect(await source.getAccountBalance(checking)).toBe(-2800);
    });

    it('stay as they are when their account closes and opens again', async () => {
      const { source, today, checking, savings } = budget;
      await add(source, checking, { date: today, amount: 5000 });
      const id = await source.createSchedule({ ...schedule, date: today });
      await source.closeAccount(checking, savings);
      expect(await read(id)).toMatchObject({
        completed: false,
        next_date: today,
      });
      await source.reopenAccount(checking);
      expect((await read(id)).account).toBe(checking);
    });

    it('keep their category and notes in their rule', async () => {
      const { source, food, rent } = budget;
      const id = await source.createSchedule({
        ...schedule,
        category: food,
        notes: 'Mobile',
      });
      expect(await read(id)).toMatchObject({ category: food, notes: 'Mobile' });
      await source.updateSchedule(id, { category: rent });
      expect(await read(id)).toMatchObject({ category: rent, notes: 'Mobile' });
      await source.updateSchedule(id, { notes: null });
      const [rule] = await source.getRules();
      expect(rule?.actions).toEqual([
        { op: 'link-schedule', value: id },
        { op: 'set', field: 'category', value: rent },
      ]);
    });

    it('link no more payments once they are over', async () => {
      const { source, today, checking } = budget;
      const id = await source.createSchedule({ ...schedule, date: today });
      const payment = {
        date: today,
        amount: schedule.amount as number,
        payee: schedule.payee,
      };
      const { schedule: linked } = await source.runRules(checking, payment);
      expect(linked).toBe(id);
      await source.updateSchedule(id, { completed: true });
      const after = await source.runRules(checking, payment);
      expect(after.schedule).toBeNull();
    });

    it('have a name of their own', async () => {
      const { source } = budget;
      await source.createSchedule(schedule);
      await expect(
        source.createSchedule({ ...schedule, name: 'phone' }),
      ).rejects.toMatchObject({ code: 'duplicate-name' });
    });
  });
}
