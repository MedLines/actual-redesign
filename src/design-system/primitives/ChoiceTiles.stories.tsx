import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { ChoiceTiles } from './ChoiceTiles';

const meta = {
  title: 'Primitives/Choices/ChoiceTiles',
  component: ChoiceTiles,
  args: {
    label: 'Period',
    value: '6',
    choices: [
      { id: '1', label: '1 month' },
      { id: '3', label: '3 months' },
      { id: '6', label: '6 months' },
      { id: '12', label: '1 year' },
      { id: 'all', label: 'All time' },
    ],
    onChange: () => undefined,
  },
} satisfies Meta<typeof ChoiceTiles>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState<string | null>(args.value);
    return <ChoiceTiles {...args} value={value} onChange={setValue} />;
  },
};

/** For more than six choices, in equal columns. */
export const Tiles: Story = {
  ...Default,
  args: {
    isLabelHidden: true,
    look: 'tiles',
    choices: [
      ...meta.args.choices,
      { id: 'prior', label: 'Prior year to date' },
      { id: 'quarter', label: 'Current quarter' },
    ],
  },
};
