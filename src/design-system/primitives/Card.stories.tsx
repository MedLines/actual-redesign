import type { Meta, StoryObj } from '@storybook/react-vite';

import { CardHeader } from '../composed/CardHeader';
import { ItemList } from '../composed/ItemList';
import { ListItem } from '../composed/ListItem';

import { Card } from './Card';
import { Text } from './Text';

const meta = {
  title: 'Primitives/Layout/Card',
  component: Card,
  args: { children: null },
} satisfies Meta<typeof Card>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Content: Story = {
  args: {
    children: (
      <>
        <CardHeader look="plain" title="Age of money" />
        <Text tone="mid">How many days money stays before it is spent.</Text>
      </>
    ),
  },
};
/** Rows under a header strip. */
export const List: Story = {
  args: {
    inset: 'list',
    children: (
      <>
        <CardHeader title="Food" amount={22100} />
        <ItemList label="Food">
          <ListItem name="Groceries" amount={16425} />
          <ListItem name="Coffee" amount={1220} />
        </ItemList>
      </>
    ),
  },
};
