import { cleanup, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { reportKinds } from './kinds/reportKinds';
import { testReports } from './testing/testReports';

import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';
import { renderFeature } from '@/testing/renderFeature';

const homeBudget = () =>
  createSampleBudgetSource({
    budget: 'home',
    storage: createMemoryStorage(),
  });

describe('ReportPage', () => {
  afterEach(cleanup);

  it.each(reportKinds.filter(kind => kind !== 'markdown'))(
    'works out %s and explains it',
    async kind => {
      renderFeature(testReports().page, `/reports/view/${kind}`, homeBudget());
      await screen.findByText('How it is worked out');
      await waitFor(() =>
        expect(screen.queryByText('Working it out…')).toBeNull(),
      );
      expect(screen.queryByText(/could not be worked out/)).toBeNull();
    },
  );

  it('starts the plans for later with what this budget puts away', async () => {
    renderFeature(testReports().page, '/reports/view/crossover', homeBudget());
    const field = await screen.findByRole('textbox', {
      name: 'You put away',
    });
    expect(Number(field.getAttribute('value'))).toBeGreaterThan(0);
    expect(screen.queryByText('Not yet')).toBeNull();
  });

  it('goes by the budget only where it plans what is kept', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    await source.setPreference('budgetType', 'tracking');
    const { page, address } = testReports();
    renderFeature(page, '/reports/view/balance-forecast', source);
    await user.click(await screen.findByRole('button', { name: /Goes by/ }));
    await user.click(await screen.findByRole('option', { name: 'The budget' }));
    await waitFor(() => expect(address()).toContain('tracking-budget'));
    expect(screen.queryByText('Count usual spending')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Filter' })).toBeNull();
  });

  it('shows every account apart, with what moved between them', async () => {
    const user = userEvent.setup();
    renderFeature(testReports().page, '/reports/view/sankey', homeBudget());
    await user.click(
      await screen.findByRole('switch', { name: 'Every account apart' }),
    );
    await user.click(
      await screen.findByRole('switch', { name: 'Show transfers' }),
    );
    await screen.findByRole('table', { name: 'Moved between accounts' });
    await screen.findByRole('columnheader', { name: 'Account' });
  });

  it('keeps the chosen period in the address', async () => {
    const user = userEvent.setup();
    const { page, address } = testReports();
    renderFeature(page, '/reports/view/cash-flow', homeBudget());
    await user.click(await screen.findByRole('button', { name: /^Period/ }));
    await user.click(await screen.findByText('3 months'));
    await waitFor(() => expect(address()).toContain('settings='));
    expect(address()).not.toContain('dialog=');
    expect(await screen.findByText('Net, 3 months')).toBeTruthy();
  });

  it('names the days that a sliding window covers now', async () => {
    const settings = JSON.stringify({
      timeFrame: {
        start: '2024-01-01',
        end: '2024-01-31',
        mode: 'sliding-window',
      },
    });
    renderFeature(
      testReports().page,
      `/reports/view/cash-flow?settings=${encodeURIComponent(settings)}`,
      homeBudget(),
    );
    await screen.findByText('Net, Nov 26 to Dec 26');
  });

  it('changes the card when it is opened from a dashboard', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    renderFeature(testReports().page, '/reports/my-cards', source);
    await user.click(await screen.findByRole('link', { name: 'Cash flow' }));
    await user.click(
      await screen.findByRole('switch', { name: 'Show balance' }),
    );
    await waitFor(async () => {
      const widgets = await source.getDashboardWidgets('my-cards');
      const card = widgets.find(({ type }) => type === 'cash-flow-card');
      expect(card?.meta).toMatchObject({ showBalance: true });
    });
  });
});
