import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { ClearedMark } from './ClearedMark';
import { Inline } from './Inline';

const meta = {
  title: 'Primitives/Rows and tables/ClearedMark',
  component: ClearedMark,
} satisfies Meta<typeof ClearedMark>;
export default meta;

type Story = StoryObj<typeof meta>;

export const States: Story = {
  args: { state: 'cleared' },
  render: () => (
    <Inline gap={16}>
      <ClearedMark state="uncleared" />
      <ClearedMark state="cleared" />
      <ClearedMark state="locked" />
    </Inline>
  ),
};
export const Pressable: Story = {
  args: { state: 'uncleared' },
  render: function Pressable() {
    const [isCleared, setIsCleared] = useState(false);
    return (
      <ClearedMark
        state={isCleared ? 'cleared' : 'uncleared'}
        onPress={() => setIsCleared(!isCleared)}
      />
    );
  },
};
