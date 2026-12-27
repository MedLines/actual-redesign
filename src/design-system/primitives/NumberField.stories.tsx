import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { NumberField } from './NumberField';

const meta = {
  title: 'Primitives/Fields/NumberField',
  component: NumberField,
  args: { label: '', value: null, onChange: () => undefined },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <NumberField {...args} value={value} onChange={setValue} />;
  },
} satisfies Meta<typeof NumberField>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: 'Days', value: 14 } };
/** In a row that already has the words. */
export const WithUnit: Story = {
  args: {
    label: 'Savings grow',
    isLabelHidden: true,
    value: 5,
    unit: '% a year',
    min: 0,
    max: 20,
    decimals: 1,
  },
};
