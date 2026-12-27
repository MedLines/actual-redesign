import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { MonthCount } from './MonthCount';

const meta = {
  title: 'Primitives/Choices/MonthCount',
  component: MonthCount,
  args: { value: 1, onChange: () => undefined },
} satisfies Meta<typeof MonthCount>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState(args.value);
    return <MonthCount {...args} value={value} onChange={setValue} />;
  },
};
export const UpToTwo: Story = { args: { ...Default.args, most: 2 } };
