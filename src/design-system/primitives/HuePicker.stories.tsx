import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { HuePicker } from './HuePicker';

const meta = {
  title: 'Primitives/Choices/HuePicker',
  component: HuePicker,
  args: { label: 'Colour', value: 'sky', onChange: () => undefined },
} satisfies Meta<typeof HuePicker>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState(args.value);
    return <HuePicker {...args} value={value} onChange={setValue} />;
  },
};
