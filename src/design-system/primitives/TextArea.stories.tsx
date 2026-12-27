import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { TextArea } from './TextArea';

const meta = {
  title: 'Primitives/Fields/TextArea',
  component: TextArea,
  args: {
    label: 'Note for December',
    value: 'The office dinner put Eating out over.\nLess in January.',
    onChange: () => undefined,
  },
} satisfies Meta<typeof TextArea>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState(args.value);
    return <TextArea {...args} value={value} onChange={setValue} />;
  },
};
