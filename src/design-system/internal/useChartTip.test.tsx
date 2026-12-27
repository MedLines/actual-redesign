import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test } from 'vitest';

import { ColumnChart } from '../composed/ColumnChart';

afterEach(cleanup);

const chart = (values: Record<string, number>) => (
  <ColumnChart
    label="Balance"
    columns={Object.entries(values).map(([id, value]) => ({
      id,
      label: id,
      value,
    }))}
    onSelect={() => undefined}
  />
);

test('the tip follows a value that changes under a resting pointer', async () => {
  const { rerender } = render(chart({ Monday: 0 }));
  await userEvent.hover(screen.getByRole('button', { name: 'Monday: 0.00' }));
  expect(screen.getByText('Monday: 0.00')).toBeTruthy();
  rerender(chart({ Monday: 215436 }));
  await screen.findByText('Monday: 2,154.36');
  expect(screen.queryByText('Monday: 0.00')).toBeNull();
});

test('the tip goes with the mark it is about', async () => {
  const { rerender } = render(chart({ Monday: 100, Tuesday: 200 }));
  await userEvent.hover(screen.getByRole('button', { name: 'Monday: 1.00' }));
  rerender(chart({ Tuesday: 200 }));
  await expect.poll(() => screen.queryByText('Monday: 1.00')).toBeNull();
});
