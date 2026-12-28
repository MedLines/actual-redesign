// @vitest-environment node
import { afterEach, beforeAll, vi } from 'vitest';

import { describeBudgetSource } from '../testing/budgetSourceContract';

import type { Engine } from './engine';
import { makeEmptyFile, openCheckedBudget } from './openCheckedBudget';
import { startNodeEngine } from './startNodeEngine';

/** Also takes every change back, which takes minutes. */
const hasLongRun = Boolean(process.env.UNDOES);

let engine: Engine;
let file: Uint8Array;

beforeAll(async () => {
  engine = await startNodeEngine();
  file = await makeEmptyFile(engine);
});

afterEach(() => vi.useRealTimers());

describeBudgetSource(
  'A budget from Actual',
  () => openCheckedBudget({ engine, file, undoes: hasLongRun }),
  { postsDuePayments: false },
);
