import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from './Button';
import { Menu } from './Menu';
import { MenuItem } from './MenuItem';

const meta = {
  title: 'Primitives/Menus and tips/MenuItem',
  component: MenuItem,
} satisfies Meta<typeof MenuItem>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { children: 'Copy last month’s budgets', icon: 'copy', detail: 'L' },
  render: args => (
    <Menu label="December" align="start" trigger={<Button>Open</Button>}>
      <MenuItem {...args} />
    </Menu>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'));
  },
};
