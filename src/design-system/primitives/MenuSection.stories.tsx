import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from './Button';
import { Menu } from './Menu';
import { MenuItem } from './MenuItem';
import { MenuSection } from './MenuSection';

const meta = {
  title: 'Primitives/Menus and tips/MenuSection',
  component: MenuSection,
} satisfies Meta<typeof MenuSection>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: 'On budget', children: <MenuItem>Checking</MenuItem> },
  render: args => (
    <Menu label="Example" align="start" trigger={<Button>Open</Button>}>
      <MenuSection {...args} />
    </Menu>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'));
  },
};
