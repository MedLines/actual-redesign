import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { MonthField } from './MonthField';

const meta = {
  title: 'Primitives/Fields/MonthField',
  component: MonthField,
  args: { label: 'From', value: '2026-07', onChange: () => undefined },
} satisfies Meta<typeof MonthField>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState(args.value);
    return <MonthField {...args} value={value} onChange={setValue} />;
  },
};
