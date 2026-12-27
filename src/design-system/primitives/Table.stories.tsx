import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Toolbar } from '../composed/Toolbar';
import type { Hue } from '../theme';
import { useRangeSelection } from '../useRangeSelection';

import { Amount } from './Amount';
import { Button } from './Button';
import { Card } from './Card';
import { CategoryBar } from './CategoryBar';
import { CategoryIcon } from './CategoryIcon';
import { ClearedMark } from './ClearedMark';
import { IconButton } from './IconButton';
import { Table, type TableColumn } from './Table';
import { TableGroupHeader } from './TableGroupHeader';
import { TableHeader, type TableSort } from './TableHeader';
import { TableRow } from './TableRow';
import { Tag } from './Tag';
import { Text } from './Text';
import { TextLink } from './TextLink';

const meta = {
  title: 'Primitives/Rows and tables/Table',
  component: Table,
  args: { label: '', columns: [], children: null },
} satisfies Meta<typeof Table>;
export default meta;

type Story = StoryObj<typeof meta>;

const budgetColumns: TableColumn[] = [
  { id: 'picture', label: '', width: 'picture' },
  { id: 'name', label: '', width: 'text' },
  { id: 'bar', label: 'Left', width: 'bar' },
  { id: 'budgeted', label: 'Budgeted', width: 'amount', align: 'end' },
  { id: 'spent', label: 'Spent', width: 'amount', align: 'end' },
  { id: 'balance', label: 'Balance', width: 'amount', align: 'end' },
];
const categories = [
  {
    id: 'groceries',
    name: 'Groceries',
    icon: 'basket',
    share: 0.3,
    budgeted: 52000,
    spent: 38815,
    balance: 16425,
  },
  {
    id: 'eating',
    name: 'Eating out',
    icon: 'cutlery',
    share: -0.1,
    budgeted: 16000,
    spent: 18730,
    balance: -780,
  },
  {
    id: 'coffee',
    name: 'Coffee',
    icon: 'cup',
    share: 0.35,
    budgeted: 3500,
    spent: 2280,
    balance: 1220,
  },
] as const;

/** Several cards whose columns line up, under one header. */
export const List: Story = {
  render: function List() {
    const [isOpen, setIsOpen] = useState(true);
    return (
      <Table label="Budget" columns={budgetColumns}>
        <TableHeader />
        <Card inset="list">
          <TableGroupHeader
            title="Food"
            isOpen={isOpen}
            onToggle={() => setIsOpen(!isOpen)}
            actions={
              <IconButton icon="more" label="More" size="row" look="quiet" />
            }
            cells={{
              budgeted: (
                <Amount
                  value={80500}
                  fraction="hide"
                  weight="regular"
                  tone="dim"
                />
              ),
              spent: (
                <Amount
                  value={64300}
                  fraction="hide"
                  weight="regular"
                  tone="dim"
                />
              ),
              balance: <Amount value={22100} fraction="hide" size="title" />,
            }}
          />
          {isOpen &&
            categories.map(category => (
              <TableRow
                key={category.id}
                cells={{
                  picture: <CategoryIcon hue="leaf" icon={category.icon} />,
                  name: (
                    <TextLink look="plain">
                      <Text tone="mid">{category.name}</Text>
                    </TextLink>
                  ),
                  bar: <CategoryBar hue="leaf" share={category.share} />,
                  budgeted: (
                    <Amount value={category.budgeted} fraction="hide" />
                  ),
                  spent: (
                    <Amount
                      value={category.spent}
                      fraction="hide"
                      weight="regular"
                      tone="dim"
                    />
                  ),
                  balance: (
                    <Amount
                      value={category.balance}
                      fraction="hide"
                      tone="negative"
                    />
                  ),
                }}
              />
            ))}
        </Card>
      </Table>
    );
  },
};

const registerColumns: TableColumn[] = [
  { id: 'check', label: '', width: 'check' },
  { id: 'date', label: 'Date', width: 'date', isSortable: true },
  { id: 'payee', label: 'Payee', width: 'text', isSortable: true },
  { id: 'notes', label: 'Notes', width: 'wide' },
  { id: 'category', label: 'Category', width: 'text' },
  { id: 'payment', label: 'Payment', width: 'short', align: 'end' },
  { id: 'deposit', label: 'Deposit', width: 'short', align: 'end' },
  { id: 'cleared', label: '', width: 'mark' },
];
type Transaction = {
  id: string;
  date?: string;
  payee: string;
  notes?: string;
  category: string;
  hue: Hue;
  amount: number;
  isCleared?: boolean;
};
const transactions: Transaction[] = [
  {
    id: '1',
    date: 'Dec 24',
    payee: 'Lidl',
    category: 'Groceries',
    hue: 'leaf',
    amount: -3440,
  },
  {
    id: '2',
    payee: 'Brightwell',
    notes: 'Employer share',
    category: 'Income',
    hue: 'gray',
    amount: 31000,
  },
  {
    id: '3',
    date: 'Dec 22',
    payee: 'Tandoor House',
    category: 'Eating out',
    hue: 'leaf',
    amount: -4200,
  },
  {
    id: '4',
    date: 'Dec 21',
    payee: 'Etsy',
    notes: '#christmas',
    category: 'Gifts',
    hue: 'plum',
    amount: -6120,
    isCleared: true,
  },
];

/** Many transactions, from edge to edge. Hold shift to pick everything in between. */
export const Register: Story = {
  render: function Register() {
    const [sort, setSort] = useState<TableSort>({
      columnId: 'date',
      direction: 'desc',
    });
    const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
    const range = useRangeSelection(
      transactions.map(transaction => transaction.id),
      selected,
      setSelected,
    );
    return (
      <Card inset="rows" label="Transactions">
        <Toolbar label="Transactions">
          <Button icon="filter">Filter</Button>
        </Toolbar>
        <Table label="Transactions" columns={registerColumns} look="register">
          <TableHeader
            sort={sort}
            onSortChange={setSort}
            selection={{
              state: range.state,
              label: 'All',
              onChange: range.toggleAll,
            }}
          />
          {transactions.map(transaction => (
            <TableRow
              key={transaction.id}
              hasDivider={transaction.date !== undefined}
              selection={{
                isSelected: selected.has(transaction.id),
                label: transaction.payee,
                onChange: (isSelected, isRange) =>
                  range.toggle(transaction.id, isSelected, isRange),
              }}
              cells={{
                date: <Text tone="dim">{transaction.date}</Text>,
                payee: transaction.payee,
                notes: transaction.notes?.startsWith('#') ? (
                  <Tag name={transaction.notes.slice(1)} hue="amber" />
                ) : (
                  <Text tone="dim">{transaction.notes}</Text>
                ),
                category: (
                  <>
                    <CategoryIcon hue={transaction.hue} icon="tag" size={24} />
                    <Text tone="mid">{transaction.category}</Text>
                  </>
                ),
                payment: transaction.amount < 0 && (
                  <Amount
                    value={transaction.amount}
                    sign="never"
                    hasSymbol={false}
                  />
                ),
                deposit: transaction.amount > 0 && (
                  <Amount
                    value={transaction.amount}
                    tone="income"
                    hasSymbol={false}
                  />
                ),
                cleared: (
                  <ClearedMark
                    state={transaction.isCleared ? 'cleared' : 'uncleared'}
                  />
                ),
              }}
            />
          ))}
        </Table>
      </Card>
    );
  },
};

const reportColumns: TableColumn[] = [
  { id: 'month', label: 'Month', width: 'equal' },
  { id: 'income', label: 'Income', width: 'equal', align: 'end' },
  { id: 'expenses', label: 'Expenses', width: 'equal', align: 'end' },
  { id: 'net', label: 'Net', width: 'equal', align: 'end' },
];
/** The figures behind a chart. */
export const Report: Story = {
  render: () => (
    <Card>
      <Table label="Each month" columns={reportColumns} look="report">
        <TableHeader />
        {['December', 'November', 'October'].map(month => (
          <TableRow
            key={month}
            cells={{
              month: <Text tone="mid">{month}</Text>,
              income: <Amount value={346530} weight="regular" />,
              expenses: <Amount value={-247670} weight="regular" />,
              net: <Amount value={98860} />,
            }}
          />
        ))}
      </Table>
    </Card>
  ),
};
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
/** More months than fit. The name and the total stay in sight. */
export const Scrolls: Story = {
  render: () => (
    <Card>
      <Table
        label="Each category by month"
        look="report"
        isScrollable
        columns={[
          { id: 'name', label: 'Category', width: 'label' },
          ...monthNames.map(id => ({
            id,
            label: id,
            width: 'amount' as const,
            align: 'end' as const,
          })),
          { id: 'total', label: 'Total', width: 'amount', align: 'end' },
        ]}
      >
        <TableHeader />
        {['Rent', 'Groceries', 'Fuel'].map(name => (
          <TableRow
            key={name}
            cells={{
              name: <Text tone="mid">{name}</Text>,
              ...Object.fromEntries(
                monthNames.map(id => [
                  id,
                  <Amount key={id} value={124000} weight="regular" />,
                ]),
              ),
              total: <Amount value={992000} />,
            }}
          />
        ))}
      </Table>
    </Card>
  ),
};
