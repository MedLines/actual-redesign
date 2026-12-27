import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { Shell } from './Shell';

import { createSampleBudgetSource } from '@/data/sample';
import { renderFeature } from '@/testing/renderFeature';

/** More than half of what a browser keeps for one page. */
const LONG_NOTE = 'x'.repeat(3_000_000);

describe('Shell', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it('says that a budget cannot be opened when it was never saved', async () => {
    const before = createSampleBudgetSource();
    await before.updateNote('groceries', LONG_NOTE);
    const file = await before.exportBudget();
    await before.importBudget(file, { type: 'actual', filename: 'big.zip' });

    renderFeature(<Shell />, '/budget', createSampleBudgetSource());
    expect(
      await screen.findByRole('heading', {
        name: 'Your budget would not open',
      }),
    ).toBeTruthy();
  });
});
