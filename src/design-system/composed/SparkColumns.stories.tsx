import type { Meta, StoryObj } from '@storybook/react-vite';

import { SparkColumns } from './SparkColumns';

const meta = {
  title: 'Composed/Charts/SparkColumns',
  component: SparkColumns,
} satisfies Meta<typeof SparkColumns>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Savings over 30 days',
    values: [3512, 3862, 3862, 3700, 3862, 3900, 3862, 3862, 3950, 3862],
  },
};
export const BelowZero: Story = {
  args: {
    label: 'Credit card over 30 days',
    values: [-300, -300, 120, 30, 0, -140, -140, -210, -380, -413],
  },
};
