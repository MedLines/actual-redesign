import type { Meta, StoryObj } from '@storybook/react-vite';

import { Card } from '../primitives/Card';
import { IconButton } from '../primitives/IconButton';

import { CardHeader } from './CardHeader';

const meta = {
  title: 'Composed/Cards and lists/CardHeader',
  component: CardHeader,
  args: { title: '' },
  decorators: [
    (Story, { args }) => (
      <Card inset={args.look === 'plain' ? 'content' : 'list'}>
        <Story />
      </Card>
    ),
  ],
} satisfies Meta<typeof CardHeader>;
export default meta;

type Story = StoryObj<typeof meta>;

/** On a card with rows. */
export const Strip: Story = { args: { title: 'You pay', amount: 2576500 } };
/** On a card with a chart. */
export const Plain: Story = {
  args: {
    title: 'Cash flow',
    look: 'plain',
    href: '#',
    actions: <IconButton icon="more" label="More" size="row" look="quiet" />,
  },
};
export const Foldable: Story = {
  args: {
    title: 'Food',
    amount: 22100,
    isOpen: false,
    onToggle: () => undefined,
  },
};
