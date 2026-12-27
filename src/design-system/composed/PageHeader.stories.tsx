import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../primitives/Button';
import { IconButton } from '../primitives/IconButton';
import { Segmented } from '../primitives/Segmented';

import { PageHeader } from './PageHeader';

const meta = {
  title: 'Composed/Page/PageHeader',
  component: PageHeader,
  args: { title: '' },
} satisfies Meta<typeof PageHeader>;
export default meta;

type Story = StoryObj<typeof meta>;

const more = <IconButton icon="more" label="More" look="quiet" />;
export const Default: Story = {
  args: {
    title: 'Reports',
    beside: (
      <Segmented
        label="Reports"
        value="overview"
        surface="page"
        isFullWidth
        choices={[
          { id: 'overview', label: 'Overview' },
          { id: 'cards', label: 'My cards' },
        ]}
        onChange={() => undefined}
      />
    ),
    actions: more,
  },
};
export const WithBack: Story = {
  args: { title: 'Cash flow', backHref: '#', actions: <Button>Export</Button> },
};
export const LongTitle: Story = {
  args: {
    title: 'Everything the four of us spent on the summer trip to Lisbon',
    actions: more,
  },
};
