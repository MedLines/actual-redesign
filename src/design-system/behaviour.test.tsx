import { useState } from 'react';

import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';

import {
  Amount,
  AmountField,
  Button,
  DateField,
  Dialog,
  FormatProvider,
  Table,
  TableHeader,
  TableRow,
  useRangeSelection,
} from '.';

afterEach(cleanup);

function AmountForm({
  onChange,
}: {
  onChange: (value: number | null) => void;
}) {
  const [value, setValue] = useState<number | null>(1000);
  return (
    <AmountField
      label="Amount"
      value={value}
      onChange={next => {
        setValue(next);
        onChange(next);
      }}
    />
  );
}

test('an amount field works out a sum when you leave it', async () => {
  const onChange = vi.fn();
  render(<AmountForm onChange={onChange} />);
  const input = screen.getByLabelText<HTMLInputElement>('Amount');
  await userEvent.clear(input);
  await userEvent.type(input, '120 / 3 + 5');
  await userEvent.tab();
  expect(onChange).toHaveBeenLastCalledWith(4500);
  expect(input.value).toBe('45.00');
});

test('an amount field keeps what it cannot read, and says so', async () => {
  const onChange = vi.fn();
  render(<AmountForm onChange={onChange} />);
  const input = screen.getByLabelText<HTMLInputElement>('Amount');
  await userEvent.clear(input);
  await userEvent.type(input, '12 + lunch');
  await userEvent.tab();
  expect(input.value).toBe('12 + lunch');
  expect(input.getAttribute('aria-invalid')).toBe('true');
  expect(onChange).toHaveBeenLastCalledWith(null);
});

test('a hidden amount is not in the text a screen reader gets', () => {
  render(
    <FormatProvider hidesAmounts>
      <Amount value={123456} />
    </FormatProvider>,
  );
  const real = document.querySelector('[data-real]');
  expect(real?.getAttribute('aria-hidden')).toBe('true');
  expect(document.querySelector('[data-dots]')?.textContent).toContain('•••');
});

test('a date is typed the way the budget writes dates', async () => {
  const onChange = vi.fn();
  render(
    <FormatProvider datePattern="dd.MM.yyyy">
      <DateField label="Date" value="2026-12-26" onChange={onChange} />
    </FormatProvider>,
  );
  const input = screen.getByLabelText<HTMLInputElement>('Date');
  expect(input.value).toBe('26.12.2026');
  await userEvent.clear(input);
  await userEvent.type(input, '03.01.2027');
  await userEvent.tab();
  expect(onChange).toHaveBeenLastCalledWith('2027-01-03');
});

const ids = ['rent', 'power', 'water', 'internet'];

function PickableTable() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const range = useRangeSelection(ids, selected, setSelected);
  return (
    <Table
      label="Bills"
      columns={[
        { id: 'check', label: '', width: 'check' },
        { id: 'name', label: 'Name', width: 'text' },
      ]}
    >
      <TableHeader
        selection={{
          state: range.state,
          label: 'All',
          onChange: range.toggleAll,
        }}
      />
      {ids.map(id => (
        <TableRow
          key={id}
          cells={{ name: id }}
          selection={{
            isSelected: selected.has(id),
            label: id,
            onChange: (isSelected, isRange) =>
              range.toggle(id, isSelected, isRange),
          }}
        />
      ))}
    </Table>
  );
}

test('shift picks every row in between', async () => {
  const user = userEvent.setup();
  render(<PickableTable />);
  await user.click(screen.getByLabelText('rent'));
  await user.keyboard('{Shift>}');
  await user.click(screen.getByLabelText('water'));
  await user.keyboard('{/Shift}');
  const picked = ids.filter(
    id => screen.getByLabelText<HTMLInputElement>(id).checked,
  );
  expect(picked).toEqual(['rent', 'power', 'water']);
  expect(screen.getByLabelText<HTMLInputElement>('All').indeterminate).toBe(
    true,
  );
});

test('Enter in a field sends the form of a dialog', async () => {
  const onSubmit = vi.fn();
  render(
    <Dialog
      title="Rename"
      isOpen
      onOpenChange={() => undefined}
      onSubmit={onSubmit}
      actions={<Button type="submit">Save</Button>}
    >
      <AmountForm onChange={() => undefined} />
    </Dialog>,
  );
  await userEvent.type(screen.getByLabelText('Amount'), '{Enter}');
  expect(onSubmit).toHaveBeenCalledOnce();
});
