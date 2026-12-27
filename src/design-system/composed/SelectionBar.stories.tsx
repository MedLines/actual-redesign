import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../primitives/Button';
import { Card } from '../primitives/Card';
import { IconButton } from '../primitives/IconButton';

import { SelectionBar } from './SelectionBar';

const meta = {
  title: 'Composed/Tools of a list/SelectionBar',
  component: SelectionBar,
  decorators: [
    Story => (
      <Card inset="rows">
        <Story />
      </Card>
    ),
  ],
} satisfies Meta<typeof SelectionBar>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    count: 2,
    sum: -7640,
    onClear: () => undefined,
    children: (
      <>
        <Button endIcon="chevron-down">Change</Button>
        <Button>Mark cleared</Button>
        <IconButton icon="more" label="More" look="quiet" />
      </>
    ),
  },
};
/** In place of a `TableHeader`. */
export const InPlaceOfAHeader: Story = {
  args: {
    count: 2,
    place: 'header',
    children: <Button size="small">Delete</Button>,
    onClear: () => undefined,
  },
};
