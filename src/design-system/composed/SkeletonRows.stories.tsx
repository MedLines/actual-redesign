import type { Meta, StoryObj } from '@storybook/react-vite';

import { Card } from '../primitives/Card';

import { SkeletonRows } from './SkeletonRows';

const meta = {
  title: 'Composed/Cards and lists/SkeletonRows',
  component: SkeletonRows,
  args: { label: 'Loading' },
  render: args => (
    <Card inset={args.hasHeader ? 'list' : 'rows'}>
      <SkeletonRows {...args} />
    </Card>
  ),
} satisfies Meta<typeof SkeletonRows>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Group: Story = { args: { hasHeader: true } };
