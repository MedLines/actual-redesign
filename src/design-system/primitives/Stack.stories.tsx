import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from './Button';
import { Stack } from './Stack';

const meta = {
  title: 'Primitives/Layout/Stack',
  component: Stack,
  args: { children: null },
} satisfies Meta<typeof Stack>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <>
        <Button>First</Button>
        <Button>Second</Button>
        <Button>Third</Button>
      </>
    ),
  },
};
export const Start: Story = {
  args: { ...Default.args, align: 'start', gap: 8 },
};
