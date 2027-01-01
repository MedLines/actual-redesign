import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { RuleDialog } from './dialog/RuleDialog';
import { RulesPage } from './RulesPage';

import type { RuleAction } from '@/data';
import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';
import { renderFeature } from '@/testing/renderFeature';

const homeBudget = () =>
  createSampleBudgetSource({
    budget: 'home',
    storage: createMemoryStorage(),
  });

const page = (
  <>
    <RulesPage />
    <RuleDialog />
  </>
);

describe('RulesPage', () => {
  afterEach(cleanup);

  it('adds a rule for a payee that has none', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    const before = await source.getRules();
    renderFeature(page, '/rules', source);
    await user.click(
      await screen.findByRole('button', { name: 'Add a rule for Pharmacy' }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'Add rule' });
    expect(
      await within(dialog).findByText(/^Matches 12 transactions/),
    ).toBeTruthy();
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    await waitFor(async () =>
      expect((await source.getRules()).length).toBe(before.length + 1),
    );
  });

  it('says what is missing and keeps the dialog open', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    const before = await source.getRules();
    renderFeature(page, '/rules?dialog=rule', source);
    const dialog = await screen.findByRole('dialog', { name: 'Add rule' });
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect(
      await within(dialog).findAllByText('Choose or type something here.'),
    ).toHaveLength(2);
    expect(await source.getRules()).toHaveLength(before.length);
  });

  it('shows an action with a template, and saves the rule without losing it', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    const actions: RuleAction[] = [
      {
        op: 'set',
        field: 'notes',
        value: '',
        options: { template: '{{payee_name}} {{date}}' },
      },
    ];
    const id = await source.createRule({
      stage: null,
      conditionsOp: 'and',
      conditions: [{ field: 'payee', op: 'contains', value: 'Bakery' }],
      actions,
    });
    const updateRule = vi.spyOn(source, 'updateRule');
    renderFeature(page, `/rules?dialog=rule&item=${id}`, source);
    const dialog = await screen.findByRole('dialog', { name: 'Edit rule' });
    expect(
      within(dialog).getByText('Set note to {{payee_name}} {{date}}'),
    ).toBeTruthy();
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(updateRule).toHaveBeenCalledWith(
        expect.objectContaining({ id, actions }),
      ),
    );
  });

  it.each([
    ['the sample', false],
    ['a budget from Actual, which refuses it', true],
  ])('offers "none of the tags" as %s can take it', async (_, isFromActual) => {
    const user = userEvent.setup();
    const source = { ...homeBudget(), isFromActual: () => isFromActual };
    const id = await source.createRule({
      stage: null,
      conditionsOp: 'and',
      conditions: [{ field: 'notes', op: 'hasTags', value: '#work' }],
      actions: [{ op: 'append-notes', value: '!' }],
    });
    renderFeature(page, `/rules?dialog=rule&item=${id}`, source);
    const dialog = await screen.findByRole('dialog', { name: 'Edit rule' });
    await user.click(
      within(dialog).getByRole('button', { name: /Comparison/ }),
    );
    expect(
      await screen.findByRole('option', { name: 'has any tag' }),
    ).toBeTruthy();
    expect(
      screen.queryAllByRole('option', { name: 'has none of' }),
    ).toHaveLength(isFromActual ? 0 : 1);
    if (isFromActual) return;
    await user.click(screen.getByRole('option', { name: 'has none of' }));
    expect(
      await within(dialog).findByText(/^Matches [\d,]+ transactions/),
    ).toBeTruthy();
  });
});
