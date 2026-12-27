import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../primitives/Button';

import { Notice } from './Notice';

const meta = {
  title: 'Composed/Messages/Notice',
  component: Notice,
  args: { children: '' },
} satisfies Meta<typeof Notice>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Overspent: Story = {
  args: {
    icon: 'cutlery',
    children: 'Eating out',
    amount: -780,
    action: <Button size="small">Cover</Button>,
  },
};
export const Waiting: Story = {
  args: {
    hue: 'amber',
    children: '3 to categorize',
    action: <Button size="small">Choose</Button>,
  },
};
/** Asks for nothing. */
export const Calm: Story = {
  args: { look: 'calm', icon: 'check', children: 'Everything is budgeted' },
};
