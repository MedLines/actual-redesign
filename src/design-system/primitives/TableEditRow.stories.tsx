import type { Meta, StoryObj } from '@storybook/react-vite';

import { AmountField } from './AmountField';
import { Button } from './Button';
import { Card } from './Card';
import { Table, type TableColumn } from './Table';
import { TableEditRow } from './TableEditRow';
import { TextField } from './TextField';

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
  title: 'Primitives/Rows and tables/TableEditRow',
  component: TableEditRow,
  args: {
    label: 'Edit Groceries',
    cells: {
      name: (
        <TextField
          label="Name"
          isLabelHidden
          look="row"
          value="Groceries"
          onChange={() => undefined}
        />
      ),
      total: (
        <AmountField
          label="Total"
          isLabelHidden
          look="row"
          value={3440}
          onChange={() => undefined}
        />
      ),
    },
    actions: (
      <>
        <Button size="small">Cancel</Button>
        <Button size="small" variant="main" type="submit">
          Save
        </Button>
      </>
    ),
    onSubmit: () => undefined,
    onCancel: () => undefined,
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
} satisfies Meta<typeof TableEditRow>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
