import type {
  DiscoveredSchedule,
  NewSchedule,
  RecurConfig,
  Schedule,
  ScheduleUpdate,
} from '../types';

type ScheduleDateRange = {
  start?: string;
  end?: string;
  count?: number;
};

export interface ScheduleSource {
  getSchedules(): Promise<Schedule[]>;
  /** Names are unique. Otherwise refused with `duplicate-name`. */
  createSchedule(schedule: NewSchedule): Promise<string>;
  updateSchedule(
    id: string,
    fields: ScheduleUpdate,
    resetNextDate?: boolean,
  ): Promise<void>;
  /** Its transactions stay. */
  deleteSchedule(id: string): Promise<void>;
  /** The dates of a recurrence, from today unless `start` says otherwise. */
  getScheduleDates(
    date: string | RecurConfig,
    range?: ScheduleDateRange,
  ): Promise<string[]>;

  // Not in @actual-app/api yet

  skipNextDate(id: string): Promise<void>;
  /** Adds the transaction now, dated on its next date or today. */
  postScheduledTransaction(
    id: string,
    options?: { today?: boolean },
  ): Promise<void>;
  /** Puts the schedule before `targetId`, or last when that is `null`. */
  moveSchedule(id: string, targetId: string | null): Promise<void>;
  /** Looks for payments that repeat: weekly, every two weeks, monthly. */
  discoverSchedules(): Promise<DiscoveredSchedule[]>;
}
