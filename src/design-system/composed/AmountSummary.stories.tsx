import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../primitives/Button';
import { Text } from '../primitives/Text';

import { AmountSummary } from './AmountSummary';

const meta = {
  title: 'Composed/Cards and lists/AmountSummary',
  component: AmountSummary,
  args: { title: '', value: 0 },
} satisfies Meta<typeof AmountSummary>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { title: 'Net worth', value: 2021379, detail: 'Up $6,276 since Jul 1' },
};
export const WithAside: Story = {
  args: {
    title: 'Spent in December',
    value: 240821,
    aside: <Text>of $2,805</Text>,
    detail: '$397 left, $79 a day for 5 days',
  },
};
export const Overspent: Story = {
  args: {
    title: 'Eating out',
    value: -780,
    tone: 'negative',
    aside: <Text>over</Text>,
    end: <Button variant="main">Cover</Button>,
  },
};
/** Not money, on a card with nothing else. */
export const Centred: Story = {
  args: {
    title: 'Age of money',
    isTitleShown: false,
    value: '82',
    unit: 'days',
    detail: 'The same as the month before',
    align: 'center',
  },
};
