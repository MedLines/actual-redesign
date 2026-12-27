import type { Meta, StoryObj } from '@storybook/react-vite';

import { TextLink } from './TextLink';

const meta = {
  title: 'Primitives/Actions/TextLink',
  component: TextLink,
} satisfies Meta<typeof TextLink>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Underline: Story = {
  args: { children: 'Link your bank instead' },
};
/** A name in a row. The line comes when you point at it. */
export const Plain: Story = { args: { children: 'Groceries', look: 'plain' } };
export const External: Story = {
  args: {
    children: 'Documentation',
    href: 'https://example.com',
    isExternal: true,
  },
};
