import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { PasswordField } from './PasswordField';

const meta = {
  title: 'Primitives/Fields/PasswordField',
  component: PasswordField,
  args: {
    label: 'Password',
    value: 'correct horse',
    onChange: () => undefined,
  },
} satisfies Meta<typeof PasswordField>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState(args.value);
    return <PasswordField {...args} value={value} onChange={setValue} />;
  },
};

export const Wrong: Story = {
  ...Default,
  args: { error: 'That is not the password of this server.' },
};
