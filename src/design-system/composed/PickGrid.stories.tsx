import type { Meta, StoryObj } from '@storybook/react-vite';

import { CategoryIcon } from '../primitives/CategoryIcon';

import { PickGrid } from './PickGrid';

const meta = {
  title: 'Composed/Cards and lists/PickGrid',
  component: PickGrid,
  args: {
    label: 'Categories',
    onPick: () => undefined,
    items: [
      {
        id: 'eating-out',
        picture: <CategoryIcon hue="red" icon="cutlery" />,
        name: 'Eating out',
        amount: -780,
      },
      {
        id: 'coffee',
        picture: <CategoryIcon hue="leaf" icon="cup" />,
        name: 'Coffee',
        amount: 1220,
      },
      {
        id: 'lunch',
        picture: <CategoryIcon hue="leaf" icon="sandwich" />,
        name: 'Lunch at work',
        amount: 5230,
      },
      {
        id: 'groceries',
        picture: <CategoryIcon hue="leaf" icon="basket" />,
        name: 'Groceries for the week',
        amount: 16425,
      },
    ],
  },
} satisfies Meta<typeof PickGrid>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
