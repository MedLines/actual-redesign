import type { Meta, StoryObj } from '@storybook/react-vite';

import { Card } from '../primitives/Card';
import { Text } from '../primitives/Text';

import { AmountSummary } from './AmountSummary';
import { PageHeader } from './PageHeader';
import { PageLayout } from './PageLayout';

const meta = {
  title: 'Composed/Page/PageLayout',
  component: PageLayout,
  args: { children: null },
} satisfies Meta<typeof PageLayout>;
export default meta;

type Story = StoryObj<typeof meta>;

export const WithSide: Story = {
  args: {
    header: <PageHeader title="Schedules" />,
    children: <Card>The list</Card>,
    side: (
      <>
        <Card>
          <AmountSummary title="Going out by Jan 31" value={153900} />
        </Card>
        <Card isStretched>The rest of the column</Card>
      </>
    ),
  },
  parameters: { layout: 'fullscreen' },
};
/** Before a budget is open. */
export const Narrow: Story = {
  args: {
    width: 'narrow',
    children: (
      <Card inset="form">
        <Text>Create a budget</Text>
      </Card>
    ),
  },
  parameters: { layout: 'fullscreen' },
};
