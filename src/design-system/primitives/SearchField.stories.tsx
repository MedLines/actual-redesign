import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { SearchField } from './SearchField';

const meta = {
  title: 'Primitives/Fields/SearchField',
  component: SearchField,
  args: { label: 'Search transactions', value: '', onChange: () => undefined },
} satisfies Meta<typeof SearchField>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState(args.value);
    return <SearchField {...args} value={value} onChange={setValue} />;
  },
};

export const OnACard: Story = {
  ...Default,
  args: { look: 'card', value: 'lidl' },
};
export const Large: Story = { ...Default, args: { look: 'large' } };
export const FullWidth: Story = {
  ...Default,
  args: { look: 'card', isFullWidth: true },
};
