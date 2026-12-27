import type { Meta, StoryObj } from '@storybook/react-vite';

import { Badge } from './Badge';
import { Inline } from './Inline';

const meta = {
  title: 'Primitives/Text and pictures/Badge',
  component: Badge,
} satisfies Meta<typeof Badge>;
export default meta;

type Story = StoryObj<typeof meta>;

export const States: Story = {
  args: { children: 'Paid' },
  render: () => (
    <Inline>
      <Badge>Paid</Badge>
      <Badge hue="red">Missed</Badge>
      <Badge hue="amber">Due today</Badge>
      <Badge hue="leaf">Matches the bank</Badge>
    </Inline>
  ),
};
/** How many wait. */
export const Count: Story = { args: { look: 'count', children: 5 } };
