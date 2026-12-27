import type { Meta, StoryObj } from '@storybook/react-vite';

import { BarList, type BarListItem } from './BarList';

const meta = {
  title: 'Composed/Charts/BarList',
  component: BarList,
  args: { label: '', items: [] },
} satisfies Meta<typeof BarList>;
export default meta;

type Story = StoryObj<typeof meta>;

const items: BarListItem[] = [
  {
    id: 'home',
    label: 'Home',
    hue: 'sky',
    value: 135600,
    of: 140800,
    marker: 140000,
  },
  {
    id: 'food',
    label: 'Food',
    hue: 'leaf',
    value: 64300,
    of: 80500,
    marker: 79000,
  },
  {
    id: 'life',
    label: 'Life',
    hue: 'plum',
    value: 25500,
    of: 33800,
    marker: 17000,
  },
  {
    id: 'around',
    label: 'Getting around',
    hue: 'amber',
    value: 15400,
    of: 25400,
    marker: 18500,
  },
];

export const List: Story = {
  args: {
    label: 'Where it went',
    items: items.map(({ marker: _marker, of: _of, ...item }) => item),
  },
};
/** The dark line is last month. */
export const Compared: Story = {
  args: {
    label: 'This month and last',
    items: items.map(({ of: _, ...item }) => item),
  },
};
export const Progress: Story = {
  args: {
    label: 'Spent so far',
    kind: 'progress',
    items: items.map(({ marker: _, ...item }) => item),
    today: { share: 0.84, label: 'Today' },
    ofLabel: amount => <>of {amount}</>,
  },
};
/** For a narrow card: the other value under each bar. */
export const ComparedInLittleRoom: Story = {
  args: {
    label: 'The biggest categories',
    kind: 'compare',
    legend: { value: 'December', marker: 'Nov 1 to 26', end: 'Change' },
    items: items.map(({ of: _, ...item }) => ({
      ...item,
      end: `${item.value < (item.marker ?? 0) ? '−' : '+'}$44`,
    })),
  },
};
/** A category under its group, and one that used more than there was. */
export const ProgressInParts: Story = {
  args: {
    ...Progress.args,
    items: [
      { id: 'food', label: 'Food', hue: 'leaf', value: 64300, of: 80500 },
      {
        id: 'eating-out',
        label: 'Eating out',
        hue: 'leaf',
        value: 18700,
        of: 16000,
        isPart: true,
        tip: '$27 over',
      },
    ],
  },
};

/** Without a plan the amounts are compared with each other, and the sum fills its line. */
export const ProgressWithoutAPlan: Story = {
  args: {
    label: 'Spent so far',
    kind: 'progress',
    items: [
      {
        id: 'all',
        label: 'Everything',
        hue: 'gray',
        value: 240800,
        isTotal: true,
      },
      ...items.map(({ marker: _, of: __, ...item }) => item),
    ],
  },
};
