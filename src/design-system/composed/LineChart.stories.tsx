import type { Meta, StoryObj } from '@storybook/react-vite';

import { LineChart } from './LineChart';

const meta = {
  title: 'Composed/Charts/LineChart',
  component: LineChart,
  args: { label: '', points: [], series: [] },
} satisfies Meta<typeof LineChart>;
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

export const Lines: Story = {
  args: { label: 'Three groups for 6 months', points, series },
};
/** Several areas stand on top of each other. */
export const Area: Story = {
  args: {
    label: 'Net worth for 6 months',
    points,
    series,
    kind: 'area',
    height: 'large',
  },
};
export const StillToCome: Story = {
  args: {
    label: 'Forecast',
    points,
    series: series.slice(0, 1),
    kind: 'area',
    expectedFrom: 'Oct',
  },
};
/** What was spent day by day, added up, against the month before. */
export const TwoMonths: Story = {
  args: {
    label: 'December against November',
    points: Array.from({ length: 30 }, (_, index) => ({
      id: String(index),
      label: `Day ${index + 1}`,
      axisLabel: { 0: '1', 9: '10', 19: '20', 29: '30' }[index],
    })),
    series: [
      {
        id: 'november',
        label: 'November',
        hue: 'gray',
        look: 'quiet',
        values: Array.from({ length: 30 }, (_, index) => 124000 + index * 4400),
      },
      {
        id: 'december',
        label: 'December',
        hue: 'sky',
        values: Array.from({ length: 30 }, (_, index) =>
          index > 25 ? null : 124000 + index * 4300 - (index % 5) * 2000,
        ),
      },
    ],
  },
};

/** Every value written in the chart, where it fits. */
export const WithValues: Story = {
  ...Lines,
  args: { ...Lines.args, areValuesShown: true },
};

/** Categories of one group have its hue, each in a shade of its own. */
export const Shades: Story = {
  args: {
    ...Lines.args,
    series: series.map((part, index) => ({
      ...part,
      hue: 'leaf',
      shade: ([0, 1, 2] as const)[index],
    })),
  },
};
