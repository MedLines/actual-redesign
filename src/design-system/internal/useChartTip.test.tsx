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
  await screen.findByText('Monday: 0.00');
  rerender(chart({ Monday: 215436 }));
  await screen.findByText('Monday: 2,154.36');
  expect(screen.queryByText('Monday: 0.00')).toBeNull();
});

test('the tip goes with the mark it is about', async () => {
  const { rerender } = render(chart({ Monday: 100, Tuesday: 200 }));
  await userEvent.hover(screen.getByRole('button', { name: 'Monday: 1.00' }));
  await screen.findByText('Monday: 1.00');
  rerender(chart({ Tuesday: 200 }));
  await expect.poll(() => screen.queryByText('Monday: 1.00')).toBeNull();
});

test('the tip goes when the pointer leaves, and stays away', async () => {
  render(chart({ Monday: 100 }));
  const monday = screen.getByRole('button', { name: 'Monday: 1.00' });
  await userEvent.hover(monday);
  await screen.findByText('Monday: 1.00');
  await userEvent.unhover(monday);
  await new Promise(resolve => setTimeout(resolve, 200));
  expect(screen.queryByText('Monday: 1.00')).toBeNull();
});

test('a press takes the tip away, and the focus it gives brings none', async () => {
  render(chart({ Monday: 100 }));
  const monday = screen.getByRole('button', { name: 'Monday: 1.00' });
  await userEvent.hover(monday);
  await screen.findByText('Monday: 1.00');
  await userEvent.click(monday);
  expect(document.activeElement).toBe(monday);
  await new Promise(resolve => setTimeout(resolve, 200));
  expect(screen.queryByText('Monday: 1.00')).toBeNull();
});

test('a press before the tip is there keeps it away', async () => {
  render(chart({ Monday: 100 }));
  await userEvent.click(screen.getByRole('button', { name: 'Monday: 1.00' }));
  await new Promise(resolve => setTimeout(resolve, 200));
  expect(screen.queryByText('Monday: 1.00')).toBeNull();
});

test('the tip of a mark that a key brings into sight stays', async () => {
  render(chart({ Monday: 100 }));
  await userEvent.tab();
  document.dispatchEvent(new Event('scroll'));
  await new Promise(resolve => setTimeout(resolve, 50));
  expect(screen.getByText('Monday: 1.00')).toBeTruthy();
});

test('a key brings the tip at once, and Escape takes it away', async () => {
  render(chart({ Monday: 100 }));
  await userEvent.tab();
  expect(screen.getByText('Monday: 1.00')).toBeTruthy();
  await userEvent.keyboard('{Escape}');
  expect(screen.queryByText('Monday: 1.00')).toBeNull();
});
