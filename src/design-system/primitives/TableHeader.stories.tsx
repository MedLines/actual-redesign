import type { Meta, StoryObj } from '@storybook/react-vite';

import { Table, type TableColumn } from './Table';
import { TableHeader } from './TableHeader';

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
  title: 'Primitives/Rows and tables/TableHeader',
  component: TableHeader,
  args: {},
  decorators: [
    Story => (
      <Table label="Where it went" columns={columns}>
        <Story />
      </Table>
    ),
  ],
} satisfies Meta<typeof TableHeader>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { title: 'Where it went' } };
/** Press a name to sort by it, again to turn it round. */
export const Sorted: Story = {
  args: {
    sort: { columnId: 'total', direction: 'desc' },
    onSortChange: () => undefined,
  },
};
/** One name over several columns. */
export const Groups: Story = {
  args: {
    title: 'Categories',
    groups: [
      {
        id: 'dec',
        columnIds: ['month', 'total'],
        title: 'December',
        end: '$148',
      },
    ],
  },
};
