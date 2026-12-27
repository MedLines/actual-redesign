import type { Meta, StoryObj } from '@storybook/react-vite';

import { AmountField } from './AmountField';
import { Button } from './Button';
import { Popover } from './Popover';

const meta = {
  title: 'Primitives/Over the page/Popover',
  component: Popover,
} satisfies Meta<typeof Popover>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'Hold for next month',
    trigger: <Button>Hold for next month</Button>,
    children: (
      <AmountField
        label="Amount"
        look="bar"
        value={14800}
        onChange={() => undefined}
      />
    ),
    actions: <Button variant="main">Hold</Button>,
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'));
  },
};
