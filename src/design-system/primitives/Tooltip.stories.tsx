import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from './Button';
import { Tooltip } from './Tooltip';

const meta = {
  title: 'Primitives/Menus and tips/Tooltip',
  component: Tooltip,
} satisfies Meta<typeof Tooltip>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    text: 'Each category starts from what is left',
    children: <Button>Rollover</Button>,
  },
};
