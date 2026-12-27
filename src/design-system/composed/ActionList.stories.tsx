import type { Meta, StoryObj } from '@storybook/react-vite';

import { ActionList } from './ActionList';

const meta = {
  title: 'Composed/Cards and lists/ActionList',
  component: ActionList,
} satisfies Meta<typeof ActionList>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Actions',
    actions: [
      { id: 'note', label: 'Edit note', icon: 'note' },
      { id: 'copy', label: 'Copy last month’s budgets', icon: 'copy' },
      { id: 'group', label: 'Group', detail: 'Food' },
      { id: 'delete', label: 'Delete', tone: 'danger' },
    ],
  },
};
