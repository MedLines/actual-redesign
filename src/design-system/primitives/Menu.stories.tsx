import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from './Button';
import { IconButton } from './IconButton';
import { Menu } from './Menu';
import { MenuDivider } from './MenuDivider';
import { MenuItem } from './MenuItem';
import { MenuSection } from './MenuSection';

const meta = {
  title: 'Primitives/Menus and tips/Menu',
  component: Menu,
} satisfies Meta<typeof Menu>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Checking',
    align: 'start',
    trigger: <IconButton icon="more" label="More" look="quiet" />,
    children: (
      <>
        <MenuItem>Import a file</MenuItem>
        <MenuItem>Sync with the bank</MenuItem>
        <MenuItem>Rename account</MenuItem>
        <MenuDivider />
        <MenuItem>Close account</MenuItem>
      </>
    ),
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'));
  },
};
export const Sections: Story = {
  args: {
    label: 'Change',
    align: 'start',
    trigger: <Button endIcon="chevron-down">Change</Button>,
    children: (
      <>
        <MenuSection label="Set to">
          <MenuItem keys="C">Category</MenuItem>
          <MenuItem keys="A">Account</MenuItem>
        </MenuSection>
        <MenuDivider />
        <MenuItem icon="eye-off" isSelected>
          Hide reconciled
        </MenuItem>
        <MenuItem isDisabled>Merge</MenuItem>
      </>
    ),
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'));
  },
};
