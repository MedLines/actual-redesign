import type { Meta, StoryObj } from '@storybook/react-vite';

import { ShareBar } from './ShareBar';

const meta = {
  title: 'Composed/Charts/ShareBar',
  component: ShareBar,
} satisfies Meta<typeof ShareBar>;
export default meta;

type Story = StoryObj<typeof meta>;

const parts = [
  { id: 'home', label: 'Home', hue: 'sky', value: 838700 },
  { id: 'food', label: 'Food', hue: 'leaf', value: 484200 },
  { id: 'life', label: 'Life', hue: 'plum', value: 111800 },
  { id: 'around', label: 'Getting around', hue: 'amber', value: 68000 },
] as const;
export const Default: Story = { args: { label: 'Where it went', parts } };
