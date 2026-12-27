import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Card } from './Card';
import { ResizablePanel } from './ResizablePanel';

const meta = {
  title: 'Primitives/Navigation/ResizablePanel',
  component: ResizablePanel,
} satisfies Meta<typeof ResizablePanel>;
export default meta;

type Story = StoryObj<typeof meta>;

/** Drag the right edge, or focus it and use the arrow keys. */
export const Default: Story = {
  args: {
    label: 'Width of the sidebar',
    width: 264,
    onResize: () => undefined,
    children: <Card>Sidebar</Card>,
  },
  render: function Default(args) {
    const [width, setWidth] = useState(args.width);
    return <ResizablePanel {...args} width={width} onResize={setWidth} />;
  },
};
