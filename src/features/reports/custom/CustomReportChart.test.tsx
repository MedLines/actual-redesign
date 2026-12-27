import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { testReports } from '../testing/testReports';

import type { NewCustomReport } from '@/data';
import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';
import { renderFeature } from '@/testing/renderFeature';

const show = (changes: Partial<NewCustomReport>) =>
  renderFeature(
    testReports().page,
    `/reports/custom?changes=${encodeURIComponent(JSON.stringify(changes))}`,
    createSampleBudgetSource({
      budget: 'home',
      storage: createMemoryStorage(),
    }),
  );
const namesInChart = async () =>
  within(await screen.findByRole('group', { name: 'Amounts of the report' }))
    .getAllByRole('button')
    .map(button => button.getAttribute('aria-label') ?? '');

describe('CustomReportChart', () => {
  afterEach(cleanup);

  it('gives every week its column, whatever the number of rows', async () => {
    show({ groupBy: 'Interval', interval: 'Weekly', rowLimit: 10 });
    const names = await namesInChart();
    expect(names.length).toBeGreaterThan(20);
    expect(names.every(name => name.startsWith('Week of'))).toBe(true);
    expect(screen.queryByText('How many')).toBeNull();
  });

  it('puts the categories past the limit together', async () => {
    show({ graphType: 'StackedBarGraph', rowLimit: 5 });
    const names = await namesInChart();
    expect(names).toHaveLength(6);
    expect(names.at(-1)).toMatch(/^\d+ more/);
    expect(screen.getAllByText('How many')).not.toEqual([]);
  });
});
