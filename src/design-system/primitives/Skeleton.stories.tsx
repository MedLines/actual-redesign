import type { Meta, StoryObj } from '@storybook/react-vite';

import { Skeleton } from './Skeleton';

const meta = {
  title: 'Primitives/Text and pictures/Skeleton',
  component: Skeleton,
} satisfies Meta<typeof Skeleton>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Line: Story = {};
export const Block: Story = { args: { shape: 'block', width: 'long' } };
export const Circle: Story = { args: { shape: 'circle' } };
