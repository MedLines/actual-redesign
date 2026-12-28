import type { Meta, StoryObj } from '@storybook/react-vite';

import { Heading } from './Heading';

const meta = {
  title: 'Primitives/Text and pictures/Heading',
  component: Heading,
} satisfies Meta<typeof Heading>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Page: Story = { args: { level: 1, children: 'Budget' } };
/** Alone on a page, before a budget is open. Differs on a phone. */
export const LightPage: Story = {
  args: { level: 1, isLight: true, children: 'Welcome' },
};
/** A sentence, on a page that only says what happened. */
export const Wrapped: Story = {
  args: {
    level: 1,
    isWrapped: true,
    children: 'This budget is open in another tab',
  },
};
export const Section: Story = {
  args: { level: 2, children: 'Getting around' },
};
/** Above the big amount of a card. */
export const Label: Story = {
  args: { level: 2, look: 'label', children: 'To Budget' },
};
