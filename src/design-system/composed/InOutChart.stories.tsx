import type { Meta, StoryObj } from '@storybook/react-vite';

import { InOutChart } from './InOutChart';

const meta = {
  title: 'Composed/Charts/InOutChart',
  component: InOutChart,
  args: {
    label: '',
    names: { income: '', expenses: '', transfers: '', balance: '' },
    months: [],
  },
} satisfies Meta<typeof InOutChart>;
export default meta;

type Story = StoryObj<typeof meta>;

const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map(
  (axisLabel, index) => ({
    id: axisLabel,
    label: `${axisLabel} 2026`,
    axisLabel,
    income: 324000 + index * 4500,
    expenses: 279600 - index * 6000,
    transfers: index === 2 ? -60000 : 0,
    balance: 200000 + index * 74000,
    isCurrent: index === 5,
  }),
);

const names = {
  income: 'Income',
  expenses: 'Expenses',
  transfers: 'Transfers',
  balance: 'Balance',
};
export const Default: Story = {
  args: {
    label: 'Cash flow for 6 months',
    names,
    height: 'large',
    months: months.map(({ balance: _, ...month }) => month),
  },
};
/** With the balance as a line over the bars. */
export const WithBalance: Story = {
  args: { label: 'Cash flow and balance for 6 months', names, months },
};
