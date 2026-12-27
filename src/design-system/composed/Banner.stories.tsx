import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../primitives/Button';

import { Banner } from './Banner';

const meta = {
  title: 'Composed/Messages/Banner',
  component: Banner,
  args: { title: '' },
} satisfies Meta<typeof Banner>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Problem: Story = {
  args: {
    title: 'This budget is not syncing',
    children: 'The server has a newer key. Enter the password to go on.',
    actions: <Button size="small">Enter password</Button>,
    onClose: () => undefined,
  },
};
export const Update: Story = {
  args: {
    title: 'Version 26.12 is out',
    icon: 'sync',
    hue: 'sky',
    actions: <Button size="small">What is new</Button>,
    onClose: () => undefined,
  },
};
