import type { Meta, StoryObj } from '@storybook/react-vite';

import { MonthStrip } from './MonthStrip';

const meta = {
  title: 'Composed/Tools of a list/MonthStrip',
  component: MonthStrip,
  args: { label: '', months: [], selected: [], onChange: () => undefined },
} satisfies Meta<typeof MonthStrip>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Month',
    selected: ['2026-12'],
    onChange: () => undefined,
    months: [
      { month: '2026-10' },
      { month: '2026-11' },
      { month: '2026-12', alert: 'Overspent' },
      { month: '2027-01' },
    ],
  },
};
/** Two months stand beside each other on the page. */
export const TwoMonths: Story = {
  args: { ...Default.args, selected: ['2026-11', '2026-12'] },
};
