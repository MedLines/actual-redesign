import type { Meta, StoryObj } from '@storybook/react-vite';

import { Card } from './Card';
import { ContextMenu } from './ContextMenu';
import { MenuItem } from './MenuItem';

const meta = {
  title: 'Primitives/Menus and tips/ContextMenu',
  component: ContextMenu,
} satisfies Meta<typeof ContextMenu>;
export default meta;

type Story = StoryObj<typeof meta>;

/** Right-click the card, or press the menu key on it. */
export const Default: Story = {
  args: {
    label: 'Checking',
    items: (
      <>
        <MenuItem>Open</MenuItem>
        <MenuItem>Rename</MenuItem>
      </>
    ),
    children: <Card>Checking</Card>,
  },
};
