import type { Meta, StoryObj } from '@storybook/react-vite';

import { Card } from './Card';
import { PullToRefresh } from './PullToRefresh';
import { Text } from './Text';

const meta = {
  title: 'Primitives/Layout/PullToRefresh',
  component: PullToRefresh,
  args: {
    label: 'Syncing',
    onRefresh: () => new Promise(done => setTimeout(done, 1200)),
    children: (
      <Card>
        <Text as="p">On a touch screen, pull this down.</Text>
      </Card>
    ),
  },
} satisfies Meta<typeof PullToRefresh>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
