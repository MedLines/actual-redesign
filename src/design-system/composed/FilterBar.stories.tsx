import type { Meta, StoryObj } from '@storybook/react-vite';

import { FilterBar } from './FilterBar';

const meta = {
  title: 'Composed/Tools of a list/FilterBar',
  component: FilterBar,
  args: {
    filters: [],
    match: 'and',
    onMatchChange: () => undefined,
    onEdit: () => undefined,
    onRemove: () => undefined,
    onClear: () => undefined,
  },
} satisfies Meta<typeof FilterBar>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    filters: [
      { id: '1', label: 'Category is Groceries' },
      { id: '2', label: 'Amount is over $20' },
    ],
    match: 'and',
    onMatchChange: () => undefined,
    onEdit: () => undefined,
    onRemove: () => undefined,
    onClear: () => undefined,
  },
};
export const OnThePage: Story = { args: { ...Default.args, surface: 'page' } };
