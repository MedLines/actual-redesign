import type { Meta, StoryObj } from '@storybook/react-vite';

import { Heading } from './Heading';
import { Icon } from './Icon';
import { PlainButton } from './PlainButton';

const meta = {
  title: 'Primitives/Actions/PlainButton',
  component: PlainButton,
  args: { children: null },
} satisfies Meta<typeof PlainButton>;
export default meta;

type Story = StoryObj<typeof meta>;

export const AroundAHeading: Story = {
  args: {
    isExpanded: true,
    label: 'Fold Food',
    children: (
      <>
        <Heading level={2}>Food</Heading>
        <Icon name="chevron-down" size={16} />
      </>
    ),
  },
};
