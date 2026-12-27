import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Tabs } from './Tabs';
import { Text } from './Text';

const meta = {
  title: 'Primitives/Choices/Tabs',
  component: Tabs,
} satisfies Meta<typeof Tabs>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Reports',
    value: 'overview',
    surface: 'page',
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'cards', label: 'My cards' },
    ],
    onChange: () => undefined,
    children: null,
  },
  render: function Default(args) {
    const [value, setValue] = useState(args.value);
    return (
      <Tabs {...args} value={value} onChange={setValue}>
        <Text>{value === 'overview' ? 'Each month' : 'Cash flow'}</Text>
      </Tabs>
    );
  },
};
