import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from './Button';
import { Menu } from './Menu';
import { MenuDivider } from './MenuDivider';
import { MenuItem } from './MenuItem';

const meta = {
  title: 'Primitives/Menus and tips/MenuDivider',
  component: MenuDivider,
} satisfies Meta<typeof MenuDivider>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
  render: () => (
    <Menu label="Example" align="start" trigger={<Button>Open</Button>}>
      <>
        <MenuItem>Rename</MenuItem>
        <MenuDivider />
        <MenuItem>Delete</MenuItem>
      </>
    </Menu>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'));
  },
};
