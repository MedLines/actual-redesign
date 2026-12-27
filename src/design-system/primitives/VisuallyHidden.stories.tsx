import type { Meta, StoryObj } from '@storybook/react-vite';

import { VisuallyHidden } from './VisuallyHidden';

const meta = {
  title: 'Primitives/Layout/VisuallyHidden',
  component: VisuallyHidden,
  args: { children: '' },
} satisfies Meta<typeof VisuallyHidden>;
export default meta;

type Story = StoryObj<typeof meta>;

/** Nothing to see. A screen reader says the words. */
export const Default: Story = { args: { children: 'for December 2026' } };
