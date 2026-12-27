import type { Meta, StoryObj } from '@storybook/react-vite';

import { TabBar } from './TabBar';

const meta = {
  title: 'Composed/Page/TabBar',
  component: TabBar,
} satisfies Meta<typeof TabBar>;
export default meta;

type Story = StoryObj<typeof meta>;

/** Only shows on a phone. */
export const Default: Story = {
  args: {
    currentId: 'budget',
    onAdd: () => undefined,
    items: [
      { id: 'budget', label: 'Budget', icon: 'wallet', href: '#' },
      { id: 'accounts', label: 'Accounts', icon: 'bank-columns', href: '#' },
      { id: 'reports', label: 'Reports', icon: 'chart-columns', href: '#' },
      { id: 'more', label: 'More', icon: 'more', href: '#' },
    ],
  },
  globals: { viewport: { value: 'phone' } },
};
