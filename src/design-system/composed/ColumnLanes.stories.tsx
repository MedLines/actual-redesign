import type { Meta, StoryObj } from '@storybook/react-vite';

import { ColumnLanes } from './ColumnLanes';

const meta = {
  title: 'Composed/Charts/ColumnLanes',
  component: ColumnLanes,
  args: {
    label: 'Food, month by month',
    columns: ['October', 'November', 'December'].map(name => ({
      id: name,
      label: `${name} 2026`,
      axisLabel: name.slice(0, 1),
      isCurrent: name === 'December',
    })),
    items: [
      {
        id: 'groceries',
        label: 'Groceries',
        hue: 'leaf',
        values: [51100, 49600, 38800],
        total: 139500,
      },
      {
        id: 'eating-out',
        label: 'Eating out',
        hue: 'leaf',
        values: [14900, 15200, 18700],
        total: 48800,
      },
      {
        id: 'coffee',
        label: 'Coffee',
        hue: 'amber',
        values: [3100, 4400, 2300],
        total: 9800,
      },
    ],
  },
} satisfies Meta<typeof ColumnLanes>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
