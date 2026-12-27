import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Segmented } from './Segmented';

const meta = {
  title: 'Primitives/Choices/Segmented',
  component: Segmented,
  args: {
    label: 'Show',
    value: 'now',
    choices: [
      { id: 'now', label: 'So far' },
      { id: 'days', label: 'Days' },
      { id: 'biggest', label: 'Biggest' },
      { id: 'months', label: 'Months' },
    ],
    onChange: () => undefined,
  },
} satisfies Meta<typeof Segmented>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState(args.value);
    return <Segmented {...args} value={value} onChange={setValue} />;
  },
};

/** In the header of a page. */
export const OnThePage: Story = {
  ...Default,
  args: {
    surface: 'page',
    value: 'overview',
    choices: [
      { id: 'overview', label: 'Overview' },
      { id: 'cards', label: 'My cards' },
    ],
  },
};
