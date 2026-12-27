import { cleanup, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { testReports } from './testing/testReports';

import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';
import { renderFeature } from '@/testing/renderFeature';

const homeBudget = () =>
  createSampleBudgetSource({
    budget: 'home',
    storage: createMemoryStorage(),
  });

const button = (name: string) => screen.findByRole('button', { name });
const item = (name: string) => screen.findByRole('menuitem', { name });

describe('DashboardPage', () => {
  afterEach(cleanup);

  it('shows on the overview what was kept and where the rest went', async () => {
    renderFeature(testReports().page, '/reports', homeBudget());
    expect(await screen.findByText('Kept from your income')).toBeTruthy();
    const rent = await screen.findByRole('link', { name: 'Rent' });
    expect(rent.getAttribute('href')).toContain('/accounts');
  });

  it('adds a card, removes it, and takes that back', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    renderFeature(testReports().page, '/reports/my-cards', source);
    const count = async () =>
      (await source.getDashboardWidgets('my-cards')).length;
    const before = await count();

    await user.click(await button('Add card'));
    await user.click(await item('Age of money'));
    await waitFor(async () => expect(await count()).toBe(before + 1));

    await user.click(await button('Cash flow, options'));
    await user.click(await item('Remove'));
    await waitFor(async () => expect(await count()).toBe(before));
    await screen.findByText('Cash flow is removed');
    await user.click(await button('Undo'));
    await waitFor(async () => expect(await count()).toBe(before + 1));
  });

  it('makes a dashboard and opens it', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    const { page, address } = testReports();
    renderFeature(page, '/reports/my-cards', source);
    await user.click(await button('Dashboard options'));
    await user.click(await item('New dashboard'));
    await user.type(await screen.findByLabelText('Name'), 'Year view{Enter}');
    expect(
      await screen.findByText('This dashboard is empty.', undefined, {
        timeout: 5000,
      }),
    ).toBeTruthy();
    const added = (await source.getDashboardPages()).find(
      ({ name }) => name === 'Year view',
    );
    expect(address()).toBe(`/reports/${added?.id}`);
  });
});
