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
const payees = '/reports/custom/payees-this-year';

describe('CustomReportPage', () => {
  afterEach(cleanup);

  it('saves a new report under its name and stays on it', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    const { page, address } = testReports();
    renderFeature(page, '/reports/custom', source);
    const name = await screen.findByLabelText('Name');
    await user.clear(name);
    await user.type(name, 'Weekly shop');
    await user.click(await button('Save report'));
    await screen.findByText('Weekly shop is saved');
    const saved = (await source.getCustomReports()).find(
      report => report.name === 'Weekly shop',
    );
    expect(address()).toBe(`/reports/custom/${saved?.id}`);
  });

  it('starts with the money that went out in six months, and transfers count', async () => {
    const user = userEvent.setup();
    renderFeature(testReports().page, '/reports/custom', homeBudget());
    await screen.findAllByText('Went out, 6 months');
    const months = screen
      .getAllByRole('columnheader')
      .map(({ textContent }) => textContent);
    expect(months).toEqual([
      'Category',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
      'Total',
    ]);
    expect(screen.getAllByText('Transfers').length).toBeGreaterThan(0);
    await user.click(await button('All'));
    const transfers = await screen.findByRole('switch', { name: 'Transfers' });
    expect(transfers).toHaveProperty('checked', true);
  });

  it('hides the summary for every report', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    renderFeature(testReports().page, payees, source);
    await screen.findAllByText(/^Went out/);
    await user.click(await button('Report options'));
    await user.click(await screen.findByRole('menuitem', { name: 'Summary' }));
    await waitFor(() => expect(screen.queryAllByText(/^Went out/)).toEqual([]));
    const { reportsViewSummary } = await source.getDevicePreferences();
    expect(reportsViewSummary).toBe(false);
  });

  it('does not save a name that another report has', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    renderFeature(testReports().page, payees, source);
    const before = await source.getCustomReports();
    const name = await screen.findByLabelText('Name');
    await user.clear(name);
    await user.type(name, 'Food, month by month');
    await user.click(await button('Update report'));
    await screen.findByText('There is already a report with that name.');
    expect(await source.getCustomReports()).toEqual(before);
  });

  it('keeps changes in the address until they are saved or undone', async () => {
    const user = userEvent.setup();
    const { page, address } = testReports();
    renderFeature(page, payees, homeBudget());
    await user.type(await screen.findByLabelText('Name'), ' so far');
    await screen.findByText('Unsaved changes');
    expect(address()).toContain('changes=');
    await user.click(await button('Undo the changes'));
    await waitFor(() =>
      expect(screen.queryByText('Unsaved changes')).toBeNull(),
    );
    expect(address()).toBe(payees);
  });
});
