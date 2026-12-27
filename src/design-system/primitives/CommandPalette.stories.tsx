import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { CommandPalette } from './CommandPalette';

const meta = {
  title: 'Primitives/Over the page/CommandPalette',
  component: CommandPalette,
} satisfies Meta<typeof CommandPalette>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    isOpen: true,
    onOpenChange: () => undefined,
    query: '',
    onQueryChange: () => undefined,
    onSelect: () => undefined,
    groups: [
      {
        label: 'Go to',
        items: [
          { id: 'budget', label: 'Budget', icon: 'wallet', keys: 'G B' },
          {
            id: 'checking',
            label: 'Checking',
            icon: 'bank-columns',
            hue: 'sky',
            detail: '$2,214',
          },
        ],
      },
      {
        label: 'Do',
        items: [
          { id: 'add', label: 'Add transaction', icon: 'plus', keys: 'T' },
        ],
      },
    ],
  },
  render: function Default(args) {
    const [query, setQuery] = useState(args.query);
    return (
      <CommandPalette
        {...args}
        query={query}
        onQueryChange={setQuery}
        groups={args.groups.map(group => ({
          ...group,
          items: group.items.filter(item =>
            item.label.toLowerCase().includes(query.toLowerCase()),
          ),
        }))}
      />
    );
  },
};
