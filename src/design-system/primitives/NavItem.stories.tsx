import type { Meta, StoryObj } from '@storybook/react-vite';

import { Badge } from './Badge';
import { NavItem } from './NavItem';

const meta = {
  title: 'Primitives/Navigation/NavItem',
  component: NavItem,
} satisfies Meta<typeof NavItem>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Current: Story = {
  args: { children: 'Budget', icon: 'wallet', href: '#', isCurrent: true },
};
export const Other: Story = {
  args: {
    children: 'Reports',
    icon: 'chart-columns',
    href: '#',
    isCurrent: false,
  },
};
export const WithCount: Story = {
  args: {
    children: 'Payees',
    icon: 'store',
    href: '#',
    isCurrent: false,
    end: <Badge look="count">5</Badge>,
  },
};
/** Without an address it does something, and is quieter. */
export const Action: Story = {
  args: { children: 'Add account', icon: 'plus' },
};
