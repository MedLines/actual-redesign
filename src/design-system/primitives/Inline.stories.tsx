import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from './Button';
import { Inline } from './Inline';

const meta = {
  title: 'Primitives/Layout/Inline',
  component: Inline,
  args: { children: null },
} satisfies Meta<typeof Inline>;
export default meta;

type Story = StoryObj<typeof meta>;

const buttons = (
  <>
    <Button variant="main">Assign</Button>
    <Button>Hold for next month</Button>
  </>
);
export const Default: Story = { args: { children: buttons } };
/** Two buttons share a card equally. */
export const Equal: Story = { args: { children: buttons, layout: 'equal' } };
export const AtBothEnds: Story = {
  args: { children: buttons, justify: 'between' },
};
