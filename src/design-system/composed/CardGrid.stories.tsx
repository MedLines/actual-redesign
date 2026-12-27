import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Card } from '../primitives/Card';

import { AmountSummary } from './AmountSummary';
import { CardGrid } from './CardGrid';
import { CardHeader } from './CardHeader';

const meta = {
  title: 'Composed/Cards and lists/CardGrid',
  component: CardGrid,
  args: { items: [] },
} satisfies Meta<typeof CardGrid>;
export default meta;

type Story = StoryObj<typeof meta>;

const card = (title: string, value: number) => (
  <Card isStretched>
    <CardHeader title={title} look="plain" />
    <AmountSummary title={title} isTitleShown={false} value={value} />
  </Card>
);

export const Default: Story = {
  render: function Render() {
    const [items, setItems] = useState([
      { id: 'worth', label: 'Net worth', x: 0, y: 0, width: 8, height: 2 },
      { id: 'number', label: 'One number', x: 8, y: 0, width: 4, height: 1 },
      { id: 'kept', label: 'Kept', x: 8, y: 1, width: 4, height: 1 },
    ]);
    const change = (id: string, next: object) =>
      setItems(
        items.map(item => (item.id === id ? { ...item, ...next } : item)),
      );
    return (
      <CardGrid
        items={items.map((item, index) => ({
          ...item,
          content: card(item.label, 2021379 - index * 700000),
        }))}
        onMove={change}
        onResize={change}
      />
    );
  },
};
