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
/** More than fit: the arrows go on, and this month is a press away when it is out of sight. */
export const ManyMonths: Story = {
  args: {
    ...Default.args,
    current: '2026-12',
    selected: ['2026-02'],
    months: Array.from({ length: 24 }, (_, index) => ({
      month: `${2026 + Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`,
    })),
  },
};
