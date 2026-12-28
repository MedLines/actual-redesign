import { accountWrites } from './accounts';
import { budgetWrites } from './budget';
import { categoryWrites } from './categories';
import { noteWrites } from './notes';
import { preferenceWrites } from './preferences';
import { reportWrites } from './reports';
import { rowWrites } from './rows';
import { scheduleWrites } from './schedules';
import type { Writes } from './writes';

/** How each change to a budget from Actual reaches Actual's own code. */
export const writes = {
  ...accountWrites,
  ...budgetWrites,
  ...categoryWrites,
  ...noteWrites,
  ...reportWrites,
  ...rowWrites,
  ...scheduleWrites,
  ...preferenceWrites,
} satisfies Writes;

export type SavedWrite = keyof typeof writes;
