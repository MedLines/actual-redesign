import type { Meta, StoryObj } from '@storybook/react-vite';

import { StackedColumnChart } from './StackedColumnChart';

const meta = {
  title: 'Composed/Charts/StackedColumnChart',
  component: StackedColumnChart,
  args: { label: '', columns: [], series: [] },
} satisfies Meta<typeof StackedColumnChart>;
export default meta;

type Story = StoryObj<typeof meta>;

const points = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map(axisLabel => ({
  id: axisLabel,
  label: `${axisLabel} 2026`,
  axisLabel,
}));
const series = [
  {
    id: 'home',
    label: 'Home',
    hue: 'sky',
    values: [139000, 141000, 135000, 140000, 142000, 135600],
  },
  {
    id: 'food',
    label: 'Food',
    hue: 'leaf',
    values: [92000, 86000, 71000, 79000, 81000, 64300],
  },
  {
    id: 'life',
    label: 'Life',
    hue: 'plum',
    values: [22000, 41000, 18000, 23000, 30000, 25500],
  },
] as const;

export const Default: Story = {
  args: { label: 'Three groups for 6 months', columns: points, series },
};
export const StillToCome: Story = {
  args: {
    ...Default.args,
    columns: points.map((point, index) => ({
      ...point,
      isCurrent: index === 3,
      isExpected: index > 3,
    })),
  },
};
/** What you owe hangs under the line. */
export const BelowZero: Story = {
  args: {
    ...Default.args,
    series: [
      ...series,
      {
        id: 'loan',
        label: 'Car loan',
        hue: 'amber',
        values: [-90000, -84000, -78000, -72000, -66000, -60000],
      },
    ],
  },
};

/** Every value written in the chart, where it fits. */
export const WithValues: Story = {
  ...Default,
  args: { ...Default.args, areValuesShown: true },
};

/** Categories of one group have its hue, each in a shade of its own. */
export const Shades: Story = {
  args: {
    ...Default.args,
    series: series.map((part, index) => ({
      ...part,
      hue: 'leaf',
      shade: ([0, 1, 2] as const)[index],
    })),
  },
};
