import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../primitives/Button';
import { Card } from '../primitives/Card';

import { EmptyState } from './EmptyState';

const meta = {
  title: 'Composed/Messages/EmptyState',
  component: EmptyState,
  args: { children: '' },
  decorators: [
    Story => (
      <Card>
        <Story />
      </Card>
    ),
  ],
} satisfies Meta<typeof EmptyState>;
export default meta;

type Story = StoryObj<typeof meta>;

export const OnACard: Story = {
  args: {
    children: 'No schedules yet. Add what repeats, such as rent.',
    action: <Button>Add schedule</Button>,
  },
};
export const WholePage: Story = {
  args: {
    icon: 'bank',
    title: 'No banks linked',
    children: 'Link a bank to bring in transactions by themselves.',
    action: <Button variant="main">Link a bank</Button>,
  },
};
