import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { ReorderableList } from './ReorderableList';
import { Text } from './Text';

const meta = {
  title: 'Primitives/Choices/ReorderableList',
  component: ReorderableList,
} satisfies Meta<typeof ReorderableList>;
export default meta;

type Story = StoryObj<typeof meta>;

/** Drag the handle, or press Enter on it and move with the arrows. */
export const Default: Story = {
  args: {
    label: 'Dashboards',
    onReorder: () => undefined,
    items: ['Overview', 'My cards', 'House', 'Summer trip'].map(name => ({
      id: name,
      label: name,
      content: <Text weight="medium">{name}</Text>,
    })),
  },
  render: function Default(args) {
    const [items, setItems] = useState(args.items);
    return (
      <ReorderableList
        {...args}
        items={items}
        onReorder={ids =>
          setItems(ids.flatMap(id => items.find(item => item.id === id) ?? []))
        }
      />
    );
  },
};
