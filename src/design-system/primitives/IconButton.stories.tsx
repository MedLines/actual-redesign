import type { Meta, StoryObj } from '@storybook/react-vite';

import { IconButton } from './IconButton';
import { Inline } from './Inline';

const meta = {
  title: 'Primitives/Actions/IconButton',
  component: IconButton,
} satisfies Meta<typeof IconButton>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { icon: 'close', label: 'Close' } };
/** The three dots of a row, a card or a page. */
export const Quiet: Story = {
  args: { icon: 'more', label: 'More', look: 'quiet' },
};
export const Accent: Story = {
  args: {
    icon: 'plus',
    label: 'Add transaction',
    look: 'accent',
    size: 'field',
  },
};
/** 40 alone, 48 beside a field, 32 in a row. */
export const Sizes: Story = {
  args: { icon: 'plus', label: 'More' },
  render: () => (
    <Inline>
      <IconButton icon="chevron-left" label="Back" />
      <IconButton icon="plus" label="More" size="field" />
      <IconButton icon="more" label="Menu" size="row" />
    </Inline>
  ),
};
export const Looks: Story = {
  args: { icon: 'plus', label: 'More' },
  render: () => (
    <Inline>
      <IconButton icon="search" label="Search" look="fill" />
      <IconButton icon="search" label="Search" look="quiet" />
      <IconButton icon="search" label="Search" look="raised" />
      <IconButton icon="search" label="Search" isDisabled />
      <IconButton icon="eye-off" label="Hide amounts" isPressed look="quiet" />
    </Inline>
  ),
};
/** Goes past the end of an amount, and shows when you point at its row. */
export const InARow: Story = {
  args: {
    icon: 'chevron-down',
    label: 'Options for groceries',
    size: 'tiny',
    look: 'quiet',
    appears: 'onRowHover',
  },
  render: args => (
    <ul>
      <li>
        Point here <IconButton {...args} />
      </li>
    </ul>
  ),
};
