import type { Meta, StoryObj } from '@storybook/react-vite';

import { ColumnChart } from './ColumnChart';

const meta = {
  title: 'Composed/Charts/ColumnChart',
  component: ColumnChart,
  args: { label: '', columns: [] },
} satisfies Meta<typeof ColumnChart>;
export default meta;

type Story = StoryObj<typeof meta>;

const days = Array.from({ length: 45 }, (_, index) => ({
  id: String(index),
  label: `Day ${index + 1}`,
  axisLabel: { 5: 'Dec 1', 30: 'Today', 36: 'Jan 1' }[index],
  value: 1800000 + Math.round(Math.sin(index / 6) * 120000) + index * 4000,
  isExpected: index > 30,
  isCurrent: index === 30,
}));
/** A balance day by day. What is still to come is paler. */
export const Balance: Story = {
  args: { label: 'Balance of all accounts for 45 days', columns: days },
};
export const Small: Story = {
  args: { ...Balance.args, height: 'small', hue: 'sea' },
};
/** Below zero is red and goes down. */
export const BelowZero: Story = {
  args: {
    label: 'Balance',
    columns: days
      .slice(0, 12)
      .map((day, index) => ({ ...day, value: 40000 - index * 8000 })),
  },
};
/** One day far above the rest, a bill to come and money that came back. */
export const Days: Story = {
  args: {
    label: 'Spending on each day',
    hue: 'leaf',
    scale: 15000,
    reference: { value: 4300, label: 'Usual', look: 'dotted' },
    columns: days.slice(0, 26).map((day, index) => ({
      ...day,
      axisLabel: index % 7 === 0 ? String(index + 1) : undefined,
      isExpected: false,
      value: index === 0 ? 133000 : 1200 + ((index * 3700) % 9000),
      valueLabel: index === 0 ? '$1,330' : undefined,
      kind: index === 24 ? 'due' : index === 20 ? 'back' : 'solid',
    })),
  },
};
/** Compared with the months before. */
export const Months: Story = {
  args: {
    label: 'What your savings pay',
    hue: 'leaf',
    reference: { value: 252500, label: 'You spend $2,525 a month' },
    columns: ['Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((name, index) => ({
      id: name,
      label: name,
      axisLabel: name,
      value: 120000 + index * 40000,
      isDimmed: index < 4,
      isCurrent: index === 4,
    })),
  },
};

/** Every value written in the chart, where it fits. */
export const WithValues: Story = {
  ...Balance,
  args: { ...Balance.args, areValuesShown: true },
};

/** Every day of a year: too many to stand apart, so they read as one shape. */
export const EveryDay: Story = {
  args: {
    label: 'Net worth over time',
    columns: Array.from({ length: 365 }, (_, index) => ({
      id: String(index),
      label: `Day ${index + 1}`,
      axisLabel: index % 60 === 4 ? `Day ${index + 1}` : undefined,
      value: 1300000 + index * 1500 - (index % 30) * 4000,
    })),
  },
};
/** A name that does not fit ends in …, and the tip has it in full. */
export const LongNames: Story = {
  args: {
    label: 'Amounts of the report',
    columns: [
      'Rent',
      'Groceries',
      'Eating out',
      'Lunch at work',
      'Electricity',
      'Home insurance',
      'Getting around',
      'Presents and cards',
      'Clothes',
      'Internet',
      'Bus pass',
    ].map((name, index) => ({
      id: name,
      label: name,
      axisLabel: name,
      value: 744000 / (index + 1),
    })),
  },
};
