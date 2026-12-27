import type { Meta, StoryObj } from '@storybook/react-vite';

import { Badge } from '../primitives/Badge';
import { Card } from '../primitives/Card';
import { CategoryBar } from '../primitives/CategoryBar';
import { CategoryIcon } from '../primitives/CategoryIcon';
import { ClearedMark } from '../primitives/ClearedMark';
import { Tag } from '../primitives/Tag';

import { ListItem } from './ListItem';
import { SparkColumns } from './SparkColumns';

const meta = {
  title: 'Composed/Cards and lists/ListItem',
  component: ListItem,
  args: { name: '' },
  decorators: [
    Story => (
      <Card inset="rows">
        <ul>
          <Story />
        </ul>
      </Card>
    ),
  ],
} satisfies Meta<typeof ListItem>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Transaction: Story = {
  args: {
    picture: <CategoryIcon hue="leaf" icon="basket" size={38} />,
    name: 'Lidl',
    detail: 'Groceries',
    amount: -3440,
    end: <ClearedMark state="uncleared" />,
  },
};
export const Category: Story = {
  args: {
    picture: <CategoryIcon hue="leaf" icon="basket" size={30} />,
    name: 'Groceries',
    detail: '$520 budgeted, $388 spent',
    amount: 16425,
    fraction: 'hide',
    bar: <CategoryBar share={0.3} hue="leaf" />,
    onPress: () => undefined,
  },
};
/** For a page with many of them. */
export const DenseCategory: Story = {
  args: { ...Category.args, isDense: true },
};
export const WithState: Story = {
  args: {
    picture: <CategoryIcon hue="amber" icon="parking" size={38} />,
    name: 'Residents permit',
    detail: 'Dec 23',
    amount: -800,
    state: <Badge hue="red">Missed</Badge>,
  },
};
export const Dimmed: Story = { args: { ...Transaction.args, isDimmed: true } };
/** The one that is the answer. */
export const Tinted: Story = { args: { ...Transaction.args, tint: 'leaf' } };
export const Large: Story = {
  args: {
    picture: <CategoryIcon hue="gray" icon="tag" size={38} />,
    name: 'Tags',
    size: 'large',
    href: '#',
  },
};
/** Hold it to start picking several. */
export const WithTags: Story = {
  args: {
    ...Transaction.args,
    tags: <Tag name="christmas" hue="amber" />,
    onPress: () => undefined,
    onHold: () => undefined,
  },
};
export const WithChart: Story = {
  args: {
    name: 'Savings',
    chart: (
      <SparkColumns
        label="Savings over 30 days"
        values={[3512, 3862, 3862, 3700, 3862, 3900, 3862, 3862]}
      />
    ),
    amount: 386223,
    href: '#',
  },
};
