import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { StepperField } from './StepperField';

const meta = {
  title: 'Primitives/Fields/StepperField',
  component: StepperField,
} satisfies Meta<typeof StepperField>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Budgeted',
    value: 52000,
    step: 1000,
    onChange: () => undefined,
  },
  render: function Default(args) {
    const [value, setValue] = useState(args.value);
    return <StepperField {...args} value={value} onChange={setValue} />;
  },
};
