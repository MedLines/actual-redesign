import type { Meta, StoryObj } from '@storybook/react-vite';

import { StepIndicator } from './StepIndicator';

const meta = {
  title: 'Composed/Messages/StepIndicator',
  component: StepIndicator,
} satisfies Meta<typeof StepIndicator>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { current: 2, total: 5 } };
