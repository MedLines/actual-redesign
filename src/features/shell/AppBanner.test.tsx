import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { AppBanner } from './AppBanner';

import { createSampleBudgetSource } from '@/data/sample';
import { renderFeature } from '@/testing/renderFeature';

/** More characters than a browser keeps for one page. */
const TOO_LONG = 'x'.repeat(6_000_000);

describe('AppBanner', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it('says that a change is not saved until it is', async () => {
    const source = createSampleBudgetSource();
    await source.updateNote('groceries', TOO_LONG);
    renderFeature(<AppBanner />, '/budget', source);
    const name = 'Your last changes are not saved';
    const banner = await screen.findByRole('status', { name });
    expect(banner.textContent).toContain('This browser is out of room');

    await source.updateNote('groceries', 'Short');
    await waitFor(() =>
      expect(screen.queryByRole('status', { name })).toBeNull(),
    );
    await source.updateNote('groceries', TOO_LONG);
    expect(await screen.findByRole('status', { name })).toBeTruthy();
  });
});
