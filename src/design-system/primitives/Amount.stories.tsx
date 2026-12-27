import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Amount } from './Amount';
import { Button } from './Button';
import { FormatProvider } from './FormatProvider';
import { Stack } from './Stack';

const meta = {
  title: 'Primitives/Text and pictures/Amount',
  component: Amount,
} satisfies Meta<typeof Amount>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Display: Story = { args: { value: 14800, size: 'display' } };
export const InARow: Story = { args: { value: 16425, fraction: 'hide' } };
/** Red below zero, with its sign. */
export const Negative: Story = { args: { value: -780, tone: 'negative' } };
/** Green above zero, with a plus. */
export const Income: Story = {
  args: { value: 324000, tone: 'income', sign: 'always', fraction: 'hide' },
};
/** Press the button: only the digits that change roll. */
export const Changes: Story = {
  args: { value: 0 },
  render: function Changes() {
    const [value, setValue] = useState(14800);
    return (
      <Stack align="start">
        <Amount value={value} size="display" />
        <Button onPress={() => setValue(value - 780)}>Cover $7.80</Button>
        <Button onPress={() => setValue(value + 2050)}>Add $20.50</Button>
      </Stack>
    );
  },
};
/** The width stays, so nothing moves when amounts are hidden. Point at it to see it. */
export const Hidden: Story = {
  args: { value: 2021379, size: 'display' },
  render: args => (
    <FormatProvider hidesAmounts>
      <Amount {...args} />
    </FormatProvider>
  ),
};
/** About so much, for a schedule whose amount changes. */
export const Approximate: Story = {
  args: { value: -6500, isApproximate: true },
};
