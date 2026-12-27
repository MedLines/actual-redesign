import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { AccountItem } from './AccountItem';
import { MovableRow } from './MovableRow';

const meta = {
  title: 'Primitives/Rows and tables/MovableRow',
  component: MovableRow,
  args: {
    group: 'account',
    id: '',
    label: '',
    onMove: () => undefined,
    children: null,
  },
} satisfies Meta<typeof MovableRow>;
export default meta;

type Story = StoryObj<typeof meta>;

const balances = { Checking: 221400, Savings: 386200, 'Credit card': -41300 };

export const Accounts: Story = {
  render: function Render() {
    const [names, setNames] = useState(Object.keys(balances));
    return (
      <>
        {names.map(name => (
          <MovableRow
            key={name}
            group="account"
            id={name}
            label={name}
            onMove={(id, targetId, place) => {
              const rest = names.filter(each => each !== id);
              const at = rest.indexOf(targetId) + (place === 'after' ? 1 : 0);
              setNames(rest.toSpliced(at, 0, id));
            }}
          >
            <AccountItem
              name={name}
              balance={balances[name as keyof typeof balances]}
              href="#account"
            />
          </MovableRow>
        ))}
      </>
    );
  },
};
