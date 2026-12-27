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

describe('SchedulesPage', () => {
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

  it('counts the next dates from the one that was not skipped', async () => {
    const source = homeBudget();
    const [rent] = (await source.getSchedules()).filter(
      ({ name }) => name === 'Rent',
    );
    const id = rent?.id ?? '';
    await source.skipNextDate(id);
    renderFeature(page, `/schedules?dialog=schedule&item=${id}`, source);
    const dialog = await screen.findByRole('dialog');
    expect(await within(dialog).findByText('Feb 1')).toBeTruthy();
    expect(within(dialog).queryByText('Jan 1')).toBeNull();
  });

  it('creates the schedules it finds in past transactions', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    const before = await source.getSchedules();
    renderFeature(page, '/schedules?dialog=find-schedules', source);
    const dialog = await screen.findByRole('dialog');
    const found = within(dialog).getAllByRole('checkbox');
    await user.click(found[0] ?? dialog);
    await user.click(found[1] ?? dialog);
    await user.click(
      within(dialog).getByRole('button', { name: 'Create 2 schedules' }),
    );
    await waitFor(async () =>
      expect((await source.getSchedules()).length).toBe(before.length + 2),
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
