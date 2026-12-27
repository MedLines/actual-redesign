import { cleanup, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';

import { useSpendingByPart } from './useSpendingByPart';

import { type SpendingMeta, useSpending } from '@/data';
import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';
import { sum } from '@/lib/money';
import { renderFeature } from '@/testing/renderFeature';

/** How far the parts are from the report they split up, in cents. */
function Differences({ meta }: { meta: SpendingMeta }) {
  const { data: report } = useSpending(meta);
  const parts = useSpendingByPart(meta, report, 'category');
  if (!report || parts.length === 0) return null;
  // The report has money that went out below zero.
  const spent = sum(parts.map(part => part.spent)) + report.upToNow.spent;
  const compared =
    sum(parts.map(part => part.comparedWith)) + report.upToNow.comparedWith;
  return (
    <output data-spent={Math.abs(spent)} data-compared={Math.abs(compared)} />
  );
}

afterEach(cleanup);

it.each<[string, SpendingMeta]>([
  ['the month before, until the same day', { isLive: true }],
  ['a whole month', { compare: '2026-10', compareTo: '2026-07' }],
  ['the budget', { mode: 'budget' }],
])('adds up to the report beside %s', async (_, meta) => {
  renderFeature(
    <Differences meta={meta} />,
    '/',
    createSampleBudgetSource({
      budget: 'home',
      storage: createMemoryStorage(),
    }),
  );
  const { dataset } = await screen.findByRole('status');
  expect(Number(dataset.spent)).toBe(0);
  // Each part is rounded to a cent.
  expect(Number(dataset.compared)).toBeLessThan(20);
});
