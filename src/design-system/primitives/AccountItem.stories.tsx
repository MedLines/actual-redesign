import type { Meta, StoryObj } from '@storybook/react-vite';

import { AccountItem } from './AccountItem';

const meta = {
  title: 'Primitives/Navigation/AccountItem',
  component: AccountItem,
} satisfies Meta<typeof AccountItem>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Levels: Story = {
  args: { name: 'Checking' },
  render: () => (
    <>
      <AccountItem
        name="Accounts"
        level="total"
        balance={2021379}
        href="#"
        isCurrent
      />
      <AccountItem name="Uncategorized" count={5} href="#" />
      <AccountItem name="On budget" level="section" balance={566400} href="#" />
      <AccountItem name="Savings" balance={386200} href="#" />
      <AccountItem
        name="Every day"
        balance={180200}
        isOpen
        onToggle={() => undefined}
      />
      <AccountItem
        name="Checking"
        level="nested"
        balance={221436}
        bank="linked"
        href="#"
      />
      <AccountItem
        name="Credit card"
        level="nested"
        balance={-41300}
        bank="problem"
        href="#"
      />
    </>
  ),
};
/** The name opens the list, the chevron folds it. The note shows when you point at it. */
export const FoldsAndOpens: Story = {
  args: {
    name: 'On budget',
    level: 'section',
    balance: 566400,
    href: '#',
    isOpen: false,
    onToggle: () => undefined,
    note: 'Everything you budget with.',
  },
};
