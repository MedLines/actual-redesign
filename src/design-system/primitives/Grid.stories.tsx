import type { Meta, StoryObj } from '@storybook/react-vite';

import { Card } from './Card';
import { Grid } from './Grid';

const meta = {
  title: 'Primitives/Layout/Grid',
  component: Grid,
  args: { children: null },
} satisfies Meta<typeof Grid>;
export default meta;

type Story = StoryObj<typeof meta>;

/** Two columns on a wide window, one on a phone. */
export const Default: Story = {
  args: {
    children: (
      <>
        <Card>One</Card>
        <Card>Two</Card>
        <Card>Three</Card>
      </>
    ),
  },
};
export const ThreeColumns: Story = { args: { ...Default.args, columns: 3 } };
