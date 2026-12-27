import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from './Button';
import { Card } from './Card';
import { Table, type TableColumn } from './Table';
import { TableAction } from './TableAction';
import { TableRow } from './TableRow';

const meta = {
  title: 'Primitives/Rows and tables/TableAction',
  component: TableAction,
  args: { children: null },
} satisfies Meta<typeof TableAction>;
export default meta;

type Story = StoryObj<typeof meta>;

const columns: TableColumn[] = [
  { id: 'name', label: 'Payee', width: 'text' },
  { id: 'date', label: 'Date', width: 'date' },
];

export const AddOne: Story = {
  render: () => (
    <Table label="Payments" columns={columns}>
      <Card inset="rows">
        <TableRow cells={{ name: 'Lidl', date: 'Dec 24' }} />
        <TableRow cells={{ name: 'Fishmonger', date: 'Dec 23' }} />
      </Card>
      <TableAction>
        <Card inset="rows">
          <Button variant="quiet" icon="plus">
            Add payment
          </Button>
        </Card>
      </TableAction>
    </Table>
  ),
};
