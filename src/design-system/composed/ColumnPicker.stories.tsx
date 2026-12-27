import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { ColumnPicker, type ColumnChoice } from './ColumnPicker';

const meta = {
  title: 'Composed/Cards and lists/ColumnPicker',
  component: ColumnPicker,
} satisfies Meta<typeof ColumnPicker>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    columns: [
      { id: 'date', label: 'Date', isShown: true, isRequired: true },
      { id: 'payee', label: 'Payee', isShown: true },
      { id: 'notes', label: 'Notes', isShown: false },
      { id: 'balance', label: 'Balance', isShown: false },
    ],
    onChange: () => undefined,
  },
  render: function Default(args) {
    const [columns, setColumns] = useState<readonly ColumnChoice[]>(
      args.columns,
    );
    return <ColumnPicker columns={columns} onChange={setColumns} />;
  },
};
