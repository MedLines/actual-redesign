import type { Meta, StoryObj } from '@storybook/react-vite';

import { Amount } from './Amount';
import { Card } from './Card';
import { Table, type TableColumn } from './Table';
import { TableRow } from './TableRow';

const columns: TableColumn[] = [
  { id: 'name', label: 'Name', width: 'text', isSortable: true },
  {
    id: 'month',
    label: 'A month',
    width: 'amount',
    align: 'end',
    isSortable: true,
  },
  {
    id: 'total',
    label: 'Total',
    width: 'amount',
    align: 'end',
    isSortable: true,
  },
];

const meta = {
  title: 'Primitives/Rows and tables/TableRow',
  component: TableRow,
  args: {
    cells: {
      name: 'Groceries',
      month: <Amount value={51900} />,
      total: <Amount value={311200} />,
    },
  },
  decorators: [
    Story => (
      <Table label="Where it went" columns={columns}>
        <Card inset="rows">
          <Story />
        </Card>
      </Table>
    ),
  ],
} satisfies Meta<typeof TableRow>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** Its panel is open. */
export const Current: Story = { args: { isCurrent: true } };
/** A part of a split transaction. */
export const Child: Story = { args: { kind: 'child' } };
export const Upcoming: Story = { args: { kind: 'upcoming' } };
export const Total: Story = { args: { kind: 'total' } };
