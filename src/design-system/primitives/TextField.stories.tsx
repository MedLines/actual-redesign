import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { TextField } from './TextField';

const meta = {
  title: 'Primitives/Fields/TextField',
  component: TextField,
  args: { label: 'Name', value: 'Groceries', onChange: () => undefined },
} satisfies Meta<typeof TextField>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState(args.value);
    return <TextField {...args} value={value} onChange={setValue} />;
  },
};

export const WithHelp: Story = {
  ...Default,
  args: {
    label: 'Server address',
    value: '',
    placeholder: 'https://',
    description: 'Where your own server runs.',
  },
};
export const Wrong: Story = {
  ...Default,
  args: { error: 'There is already a category with this name.' },
};
/** While a row of a table is edited. */
export const InATable: Story = {
  ...Default,
  args: { look: 'row', isLabelHidden: true, label: 'Notes', value: '#work' },
};
export const Disabled: Story = { ...Default, args: { isDisabled: true } };
/** The name on top of a card. Escape puts back what was there. */
export const Title: Story = {
  ...Default,
  args: {
    look: 'title',
    label: 'Name of the payee',
    value: 'Harbour Lettings',
  },
};
