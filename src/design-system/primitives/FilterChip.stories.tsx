import type { Meta, StoryObj } from '@storybook/react-vite';

import { FilterChip } from './FilterChip';

const meta = {
  title: 'Primitives/Choices/FilterChip',
  component: FilterChip,
  args: { children: '', onEdit: () => undefined, onRemove: () => undefined },
} satisfies Meta<typeof FilterChip>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: 'Category is Groceries',
    onEdit: () => undefined,
    onRemove: () => undefined,
  },
};
export const OnThePage: Story = { args: { ...Default.args, surface: 'page' } };
