import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Switch } from './Switch';

const meta = {
  title: 'Primitives/Choices/Switch',
  component: Switch,
  args: { label: 'Hide amounts', isSelected: true, onChange: () => undefined },
} satisfies Meta<typeof Switch>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState(args.isSelected);
    return <Switch {...args} isSelected={value} onChange={setValue} />;
  },
};

export const Off: Story = { ...Default, args: { isSelected: false } };
export const Disabled: Story = { ...Default, args: { isDisabled: true } };
