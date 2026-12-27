import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../primitives/Button';

import { FloatingBar } from './FloatingBar';

const meta = {
  title: 'Composed/Tools of a list/FloatingBar',
  component: FloatingBar,
} satisfies Meta<typeof FloatingBar>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Reconciling: Story = {
  args: {
    label: 'Difference',
    value: 0,
    detail: 'Matches the bank',
    children: <Button>Lock</Button>,
  },
};
