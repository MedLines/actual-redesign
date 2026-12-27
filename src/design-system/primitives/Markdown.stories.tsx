import type { Meta, StoryObj } from '@storybook/react-vite';

import { Markdown } from './Markdown';

const meta = {
  title: 'Primitives/Text and pictures/Markdown',
  component: Markdown,
} satisfies Meta<typeof Markdown>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Note: Story = {
  args: {
    children:
      'The office dinner put **Eating out** over.\n\n- Less in January\n- Ask about the [refund](https://example.com)\n\n| Month | Left |\n| --- | --- |\n| Nov | -$12 |\n| Dec | $148 |',
  },
};
