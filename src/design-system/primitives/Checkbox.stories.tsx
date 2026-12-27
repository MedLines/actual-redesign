import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Checkbox } from './Checkbox';

const meta = {
  title: 'Primitives/Choices/Checkbox',
  component: Checkbox,
  args: {
    children: 'Roll overspending over to next month',
    isSelected: false,
    onChange: () => undefined,
  },
} satisfies Meta<typeof Checkbox>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState(args.isSelected);
    return <Checkbox {...args} isSelected={value} onChange={setValue} />;
  },
};

export const Checked: Story = { ...Default, args: { isSelected: true } };
/** Above a list where some rows are picked. */
export const Some: Story = {
  ...Default,
  args: { isIndeterminate: true, children: 'All payees' },
};
export const Disabled: Story = { ...Default, args: { isDisabled: true } };
/** At the start of a row, pale until you point at it. */
export const InARow: Story = {
  ...Default,
  args: { children: undefined, label: 'Lidl', look: 'row' },
};
/** In a register, where hundreds stand under each other. */
export const Pale: Story = {
  ...Default,
  args: { children: undefined, label: 'Lidl', look: 'pale' },
};
