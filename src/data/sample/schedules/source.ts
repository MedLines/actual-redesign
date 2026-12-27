import {
  datesBetween,
  firstDates,
  nextDateFrom,
} from '../../schedules/recurrence';
import type { ScheduleSource } from '../../source/schedules';
import type { Schedule, ScheduleUpdate } from '../../types';
import {
  createId,
  findById,
  moveBefore,
  removeById,
  updateById,
} from '../collections';
import type { BudgetDocument, StoredSchedule } from '../document';
import type { DocumentStore } from '../DocumentStore';

import { createSchedule, scheduleName } from './createSchedule';
import { discoverSchedules } from './discoverSchedules';
import {
  readSchedule,
  readSchedules,
  updateScheduleRule,
} from './scheduleRule';
import { postSchedule, settleSchedules, skipNextDate } from './settleSchedules';

function storedFields(
  document: BudgetDocument,
  id: string,
  fields: ScheduleUpdate,
): Partial<StoredSchedule> {
  const {
    payee: _payee,
    account: _account,
    amount: _amount,
    amountOp: _amountOp,
    date: _date,
    dateOp: _dateOp,
    category: _category,
    notes: _notes,
    ...stored
  } = fields;
  return stored.name === undefined
    ? stored
    : { ...stored, name: scheduleName(document, stored.name, id) };
}

function updateSchedule(
  document: BudgetDocument,
  id: string,
  fields: ScheduleUpdate,
  resetNextDate: boolean,
  today: string,
): BudgetDocument {
  const schedule = readSchedule(document, findById(document.schedules, id));
  const rules = document.rules.map(rule =>
    rule.id === schedule.rule
      ? updateScheduleRule(rule, schedule, fields)
      : rule,
  );
  const next: Schedule = { ...schedule, ...fields };
  // A closed account keeps its schedules still, so a new one starts afresh.
  const hasNewDates =
    next.account !== schedule.account ||
    JSON.stringify(next.date) !== JSON.stringify(schedule.date);
  const nextDate =
    resetNextDate || (hasNewDates && fields.next_date === undefined)
      ? nextDateFrom(next.date, today)
      : null;
  return {
    ...document,
    rules,
    schedules: updateById(document.schedules, id, {
      ...storedFields(document, id, fields),
      ...(nextDate ? { next_date: nextDate } : {}),
    }),
  };
}

function deleteSchedule(document: BudgetDocument, id: string): BudgetDocument {
  const { rule } = findById(document.schedules, id);
  return {
    ...document,
    schedules: removeById(document.schedules, id),
    rules: document.rules.filter(candidate => candidate.id !== rule),
    transactions: document.transactions.map(transaction =>
      transaction.schedule === id
        ? { ...transaction, schedule: null }
        : transaction,
    ),
  };
}

export function createScheduleSource(store: DocumentStore): ScheduleSource {
  const update = (change: (document: BudgetDocument) => BudgetDocument) =>
    store.update(document => settleSchedules(change(document), store.today));
  const read = (document: BudgetDocument, id: string) =>
    readSchedule(document, findById(document.schedules, id));

  return {
    async getSchedules() {
      return readSchedules(store.document);
    },

    async createSchedule(schedule) {
      const id = createId();
      update(document => createSchedule(document, id, schedule, store.today));
      return id;
    },

    async updateSchedule(id, fields, resetNextDate = false) {
      update(document =>
        updateSchedule(document, id, fields, resetNextDate, store.today),
      );
    },

    async deleteSchedule(id) {
      store.update(document => deleteSchedule(document, id));
    },

    async getScheduleDates(date, { start, end, count = 12 } = {}) {
      const from = start ?? store.today;
      return end
        ? datesBetween(date, from, end)
        : firstDates(date, from, count);
    },

    async skipNextDate(id) {
      update(document => skipNextDate(document, read(document, id)));
    },

    async postScheduledTransaction(id, { today = false } = {}) {
      update(document => {
        const schedule = read(document, id);
        const date = today ? store.today : schedule.next_date;
        return postSchedule(document, schedule, store.today, date);
      });
    },

    async moveSchedule(id, targetId) {
      store.update(document => ({
        ...document,
        schedules: moveBefore(document.schedules, id, targetId),
      }));
    },

    async discoverSchedules() {
      return discoverSchedules(store.document);
    },
  };
}
