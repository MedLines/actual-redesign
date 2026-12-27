import type { Meta, StoryObj } from '@storybook/react-vite';

import { Stack } from '../primitives/Stack';

import { ChartLegend } from './ChartLegend';
import { DonutChart } from './DonutChart';

const meta = {
  title: 'Composed/Charts/DonutChart',
  component: DonutChart,
} satisfies Meta<typeof DonutChart>;
export default meta;

type Story = StoryObj<typeof meta>;

const parts = [
  { id: 'home', label: 'Home', hue: 'sky', value: 838700 },
  { id: 'food', label: 'Food', hue: 'leaf', value: 484200 },
  { id: 'life', label: 'Life', hue: 'plum', value: 111800 },
  { id: 'around', label: 'Getting around', hue: 'amber', value: 68000 },
] as const;

/** With its legend, which has the amounts. */
export const Default: Story = {
  args: { label: 'Where it went', totalLabel: 'Went out', parts },
  render: args => (
    <Stack gap={16}>
      <DonutChart {...args} />
      <ChartLegend items={args.parts} layout="list" />
    </Stack>
  ),
};
/** The categories of each group in a ring around it. Each part opens its list. */
export const WithParts: Story = {
  args: {
    label: 'Where it went',
    totalLabel: 'Went out',
    onSelect: () => undefined,
    parts: parts.map(part => ({
      ...part,
      parts: [0.6, 0.4].map(share => ({
        id: `${part.id}-${share}`,
        label: `${part.label}, part`,
        value: part.value * share,
      })),
    })),
  },
};

/** Every value written in the chart, where it fits. */
export const WithValues: Story = {
  ...Default,
  args: { ...Default.args, areValuesShown: true },
};
