import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { ScheduleDialog } from './dialog/ScheduleDialog';
import { SchedulesPage } from './SchedulesPage';

import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';
import { renderFeature } from '@/testing/renderFeature';

const homeBudget = () =>
  createSampleBudgetSource({
    budget: 'home',
    storage: createMemoryStorage(),
  });

const page = (
  <>
    <SchedulesPage />
    <ScheduleDialog />
  </>
);

// A whole page takes a while when the machine is busy.
const PAGE_TEST_TIME = 20_000;

describe('SchedulesPage', { timeout: PAGE_TEST_TIME }, () => {
  afterEach(cleanup);

  it('renames a schedule without touching its dates', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    const rent = (await source.getSchedules()).find(
      ({ name }) => name === 'Rent',
    );
    renderFeature(page, '/schedules', source);
    await user.click(await screen.findByRole('button', { name: /^Rent/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Edit schedule' });
    const name = within(dialog).getByRole('textbox', {
      name: 'Name, if you want one',
    });
    await user.clear(name);
    await user.type(name, 'Flat');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    await waitFor(async () =>
      expect(
        (await source.getSchedules()).find(({ id }) => id === rent?.id),
      ).toEqual({ ...rent, name: 'Flat' }),
    );
  });

  it('creates the schedules it finds in past transactions', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    const before = await source.getSchedules();
    renderFeature(page, '/schedules?dialog=find-schedules', source);
    const dialog = await screen.findByRole('dialog');
    const found = within(dialog).getAllByRole('checkbox');
    await user.click(found[0] ?? dialog);
    await user.click(
      within(dialog).getByRole('button', { name: 'Create schedules' }),
    );
    await waitFor(async () =>
      expect((await source.getSchedules()).length).toBe(
        before.length + found.length - 1,
      ),
    );
  });

  it('asks for an amount and a payee before it saves', async () => {
    const user = userEvent.setup();
    renderFeature(page, '/schedules?dialog=schedule', homeBudget());
    const dialog = await screen.findByRole('dialog', { name: 'Add schedule' });
    await user.click(
      within(dialog).getByRole('button', { name: 'Add schedule' }),
    );
    expect(await within(dialog).findByText('Type an amount.')).toBeTruthy();
    expect(within(dialog).getByText('Choose who it is for.')).toBeTruthy();
  });
});
