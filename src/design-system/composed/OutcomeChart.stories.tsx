import type { Meta, StoryObj } from '@storybook/react-vite';

import { OutcomeChart } from './OutcomeChart';

const meta = {
  title: 'Composed/Charts/OutcomeChart',
  component: OutcomeChart,
  args: {
    label: '67 of 100 futures still have money after 30 years',
    outcomes: Array.from({ length: 100 }, (_, index) => ({
      id: String(index),
      isGood: index < 67,
      label: index < 67 ? 'Still has money' : 'Runs out before',
    })),
  },
} satisfies Meta<typeof OutcomeChart>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
