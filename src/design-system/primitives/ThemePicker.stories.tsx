import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { ThemePicker } from './ThemePicker';

const meta = {
  title: 'Primitives/Choices/ThemePicker',
  component: ThemePicker,
  args: { value: 'light', onChange: () => undefined },
} satisfies Meta<typeof ThemePicker>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState(args.value);
    return <ThemePicker {...args} value={value} onChange={setValue} />;
  },
};
