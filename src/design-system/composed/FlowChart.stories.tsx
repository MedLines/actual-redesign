import type { Meta, StoryObj } from '@storybook/react-vite';

import { FlowChart } from './FlowChart';

const meta = {
  title: 'Composed/Charts/FlowChart',
  component: FlowChart,
} satisfies Meta<typeof FlowChart>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Where each dollar went in December',
    source: { label: 'Came in, December', value: 346530 },
    groups: [
      {
        id: 'home',
        label: 'Home',
        hue: 'sky',
        value: 135600,
        parts: [
          { id: 'rent', label: 'Rent', value: 124000, icon: 'house' },
          { id: 'power', label: 'Electricity', value: 7100, icon: 'bolt' },
          { id: 'net', label: 'Internet', value: 4500, icon: 'wifi' },
        ],
      },
      {
        id: 'food',
        label: 'Food',
        hue: 'leaf',
        value: 64300,
        parts: [
          { id: 'groceries', label: 'Groceries', value: 38800, icon: 'basket' },
          { id: 'eating', label: 'Eating out', value: 18700, icon: 'cutlery' },
          {
            id: 'lunch',
            label: 'Lunch at work',
            value: 6800,
            icon: 'sandwich',
          },
        ],
      },
      {
        id: 'life',
        label: 'Life',
        hue: 'plum',
        value: 25500,
        parts: [{ id: 'gifts', label: 'Gifts', value: 25500, icon: 'gift' }],
      },
      {
        id: 'around',
        label: 'Getting around',
        hue: 'amber',
        value: 15400,
        parts: [{ id: 'fuel', label: 'Fuel', value: 15400, icon: 'fuel' }],
      },
      { id: 'kept', label: 'Kept', hue: 'gray', value: 98900 },
    ],
  },
};
/** The one chart of a page. */
export const OnAPage: Story = {
  args: {
    ...Default.args,
    height: 'page',
    isShareShown: true,
    onSelect: () => undefined,
  },
};
