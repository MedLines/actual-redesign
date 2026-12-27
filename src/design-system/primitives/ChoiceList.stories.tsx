import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { ChoiceList } from './ChoiceList';

const meta = {
  title: 'Primitives/Choices/ChoiceList',
  component: ChoiceList,
  args: {
    label: 'Budget type',
    value: 'envelope',
    choices: [
      {
        id: 'envelope',
        label: 'Envelope',
        note: 'Usual',
        description:
          'Budget only the money you have. What is left goes to next month.',
      },
      {
        id: 'tracking',
        label: 'Tracking',
        description: 'Plan income and expenses, and see what you save.',
      },
    ],
    onChange: () => undefined,
  },
} satisfies Meta<typeof ChoiceList>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState(args.value);
    return <ChoiceList {...args} value={value} onChange={setValue} />;
  },
};
