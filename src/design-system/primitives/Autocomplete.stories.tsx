import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Autocomplete } from './Autocomplete';

const meta = {
  title: 'Primitives/Fields/Autocomplete',
  component: Autocomplete,
  args: {
    label: 'Category',
    value: 'groceries',
    groups: [
      {
        label: 'Food',
        options: [
          {
            id: 'groceries',
            label: 'Groceries',
            detail: '$164',
            picture: { hue: 'leaf', icon: 'basket' },
          },
          {
            id: 'eating',
            label: 'Eating out',
            detail: '−$8',
            picture: { hue: 'leaf', icon: 'cutlery' },
          },
        ],
      },
      {
        label: 'Home',
        options: [
          {
            id: 'rent',
            label: 'Rent',
            detail: '$0',
            picture: { hue: 'sky', icon: 'house' },
          },
        ],
      },
    ],
    onChange: () => undefined,
  },
} satisfies Meta<typeof Autocomplete>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState(args.value);
    return <Autocomplete {...args} value={value} onChange={setValue} />;
  },
};

/** Offers to add a payee that is not there yet. */
export const CanCreate: Story = {
  ...Default,
  args: { label: 'Payee', onCreate: () => undefined },
};
export const InATable: Story = {
  ...Default,
  args: { look: 'row', isLabelHidden: true },
};
