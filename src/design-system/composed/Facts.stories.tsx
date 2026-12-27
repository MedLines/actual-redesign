import type { Meta, StoryObj } from '@storybook/react-vite';

import { Facts } from './Facts';

const meta = {
  title: 'Composed/Cards and lists/Facts',
  component: Facts,
} satisfies Meta<typeof Facts>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Rows: Story = {
  args: {
    fraction: 'hide',
    facts: [
      { id: 'available', label: 'Available funds', value: 346530 },
      { id: 'overspent', label: 'Overspent in Nov', value: -1230 },
      { id: 'week', label: 'A week starts on', value: 'Sunday' },
    ],
  },
};
export const Columns: Story = {
  args: {
    layout: 'columns',
    fraction: 'hide',
    facts: [
      { id: 'in', label: 'Came in', value: 1979500 },
      { id: 'out', label: 'Spent', value: 1529500 },
      { id: 'kept', label: 'Kept a month', value: 75000 },
    ],
  },
};
/** The legend of a chart, with totals you can open. */
export const WithColours: Story = {
  args: {
    layout: 'columns',
    fraction: 'hide',
    facts: [
      {
        id: 'income',
        label: 'Income',
        hue: 'leaf',
        value: 1979500,
        onPress: () => undefined,
      },
      {
        id: 'expenses',
        label: 'Expenses',
        hue: 'amber',
        value: 1529500,
        onPress: () => undefined,
      },
    ],
  },
};
