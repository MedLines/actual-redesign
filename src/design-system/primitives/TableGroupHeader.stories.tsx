import type { Meta, StoryObj } from '@storybook/react-vite';

import { Amount } from './Amount';
import { Card } from './Card';
import { Table, type TableColumn } from './Table';
import { TableGroupHeader } from './TableGroupHeader';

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
  title: 'Primitives/Rows and tables/TableGroupHeader',
  component: TableGroupHeader,
  args: { title: 'Food' },
  decorators: [
    Story => (
      <Table label="Where it went" columns={columns}>
        <Card inset="list">
          <Story />
        </Card>
      </Table>
    ),
  ],
} satisfies Meta<typeof TableGroupHeader>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    cells: { total: <Amount value={484200} size="title" fraction="hide" /> },
  },
};
export const Folded: Story = {
  args: { ...Default.args, isOpen: false, onToggle: () => undefined },
};
