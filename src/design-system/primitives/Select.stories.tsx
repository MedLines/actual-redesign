import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Select } from './Select';

const meta = {
  title: 'Primitives/Fields/Select',
  component: Select,
  args: {
    label: 'Repeats',
    value: 'monthly',
    options: [
      { id: 'weekly', label: 'Every week' },
      { id: 'monthly', label: 'Every month' },
      { id: 'yearly', label: 'Every year' },
    ],
    onChange: () => undefined,
  },
} satisfies Meta<typeof Select>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState<string | null>(args.value);
    return <Select {...args} value={value} onChange={setValue} />;
  },
};

/** At the end of a setting. */
export const Quiet: Story = {
  ...Default,
  args: { look: 'quiet', isLabelHidden: true },
};
export const Empty: Story = {
  ...Default,
  args: { value: null, placeholder: 'Choose' },
};
export const Groups: Story = {
  ...Default,
  args: {
    label: 'Account',
    value: 'checking',
    groups: [
      {
        label: 'On budget',
        options: [
          { id: 'checking', label: 'Checking' },
          { id: 'savings', label: 'Savings' },
        ],
      },
      { label: 'Off budget', options: [{ id: 'pension', label: 'Pension' }] },
    ],
  },
};
