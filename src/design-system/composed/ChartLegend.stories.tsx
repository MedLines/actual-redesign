import type { Meta, StoryObj } from '@storybook/react-vite';

import { ChartLegend } from './ChartLegend';

const meta = {
  title: 'Composed/Charts/ChartLegend',
  component: ChartLegend,
  args: { items: [] },
} satisfies Meta<typeof ChartLegend>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Line: Story = {
  args: {
    items: [
      { id: 'in', label: 'Income', hue: 'leaf', value: 346530 },
      { id: 'out', label: 'Expenses', hue: 'amber', value: 247670 },
      { id: 'next', label: 'Still to come', hue: 'sky', look: 'expected' },
      { id: 'balance', label: 'Balance', hue: 'gray', look: 'line' },
    ],
  },
};
export const List: Story = { args: { ...Line.args, layout: 'list' } };
/** The kinds of a column. */
export const Kinds: Story = {
  args: {
    items: [
      { id: 'due', label: 'Bill due', hue: 'gray', look: 'due' },
      { id: 'back', label: 'Money back, $44', hue: 'leaf', look: 'back' },
      { id: 'dot', label: 'Paid', hue: 'leaf', look: 'dot' },
      { id: 'ring', label: 'Upcoming', hue: 'leaf', look: 'ring' },
    ],
  },
};
/** Several things of one hue, as their chart draws them. */
export const Shades: Story = {
  args: {
    items: ([0, 1, 2, 3, 4, 5] as const).map(shade => ({
      id: String(shade),
      label: `Shade ${shade}`,
      hue: 'leaf',
      shade,
    })),
  },
};
