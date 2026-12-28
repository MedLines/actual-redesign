import type { updateSchedule } from '@actual-app/api';

import type { StoredSchedule } from '../../sample/document';
import { conditionsForSchedule } from '../../sample/schedules/scheduleRule';
import type { NewSchedule } from '../../types';

import { compareRows } from './compareRows';
import { writeRows, writeRules } from './rows';
import type { Change, Writes } from './writes';

type EngineSchedule = Parameters<typeof updateSchedule>[1];

/** The date itself is moved by the engine, which works it out from the rule. */
function ownFields({
  id: _id,
  rule: _rule,
  next_date: _nextDate,
  ...fields
}: Partial<StoredSchedule>) {
  // Its type leaves out that a schedule may have no name.
  return fields as Partial<EngineSchedule>;
}

/** What a payment did to its schedule: on to the next date, or completed. */
async function writeProgress({ send, before, after }: Change) {
  const { updated } = compareRows(before.schedules, after.schedules);
  for (const { id, ...fields } of updated) {
    if (fields.next_date !== undefined) {
      await send('schedule/skip-next-date', { id });
    }
    if (fields.completed !== undefined) {
      const { completed } = fields;
      await send('schedule/update', { schedule: { id, completed } });
    }
  }
}

function conditionsOf(schedule: NewSchedule) {
  return conditionsForSchedule({
    payee: schedule.payee ?? null,
    account: schedule.account ?? null,
    amount: schedule.amount ?? 0,
    amountOp: schedule.amountOp ?? 'isapprox',
    date: schedule.date,
    dateOp: schedule.dateOp ?? 'isapprox',
  });
}

export const scheduleWrites = {
  createSchedule: {
    // Its rule gets an id from Actual.
    waits: true,
    run: async ({ send, engine, before, after }, schedule) => {
      const { added } = compareRows(before.schedules, after.schedules);
      const [created] = added;
      if (!created) return;
      const { id } = created;
      await send('schedule/create', {
        schedule: { id, ...ownFields(created) },
        conditions: conditionsOf(schedule) as never,
      });
      const { actions = [] } =
        after.rules.find(rule => rule.id === created.rule) ?? {};
      if (actions.length > 1) {
        const rules = await engine.getRules();
        const rule = rules.find(candidate =>
          candidate.actions.some(
            ({ op, value }) => op === 'link-schedule' && value === id,
          ),
        );
        await send('rule-update', { ...rule, actions } as never);
      }
      return id;
    },
  },
  updateSchedule: {
    run: async (change, id, fields) => {
      const { send, before, after } = change;
      await writeRules(change);
      const { updated } = compareRows(before.schedules, after.schedules);
      const { next_date, ...own } =
        updated.find(schedule => schedule.id === id) ?? {};
      const resetNextDate =
        next_date !== undefined && fields.next_date === undefined;
      const schedule = { id, ...ownFields(own) };
      if (!resetNextDate && Object.keys(schedule).length === 1) return;
      await send('schedule/update', { schedule, resetNextDate });
    },
  },
  deleteSchedule: {
    run: async ({ send }, id) => {
      await send('schedule/delete', { id });
    },
  },
  skipNextDate: { run: writeProgress },
  postScheduledTransaction: {
    run: async change => {
      await writeRows(change);
      await writeProgress(change);
    },
  },
  moveSchedule: {
    run: async ({ send }, id, targetId) => {
      await send('schedule/move', { id, targetId });
    },
  },
} satisfies Writes;
