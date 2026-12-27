import type { Meta, StoryObj } from '@storybook/react-vite';

import { CategoryIcon } from '../primitives/CategoryIcon';

import { ItemList } from './ItemList';
import { ListItem } from './ListItem';

const meta = {
  title: 'Composed/Cards and lists/ItemList',
  component: ItemList,
} satisfies Meta<typeof ItemList>;
export default meta;

type Story = StoryObj<typeof meta>;

/** A day of transactions on a phone. */
export const Default: Story = {
  args: {
    label: 'Thursday, December 24',
    title: 'Thu, Dec 24',
    isCard: true,
    children: (
      <>
        <ListItem name="Lidl" detail="Groceries" amount={-3440} />
        <ListItem
          name="Brightwell"
          detail="Income"
          amount={31000}
          amountTone="income"
        />
      </>
    ),
  },
};
/** A few things to choose from, such as the budgets on this device. */
export const WithLines: Story = {
  args: {
    label: 'Budgets',
    isCard: true,
    hasLines: true,
    children: ['Home', 'Studio'].map(name => (
      <ListItem
        key={name}
        size="large"
        picture={<CategoryIcon hue="sky" name={name} size={40} />}
        name={name}
        detail="Synced"
        onPress={() => undefined}
      />
    )),
  },
};
