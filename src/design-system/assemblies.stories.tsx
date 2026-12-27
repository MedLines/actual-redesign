import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import {
  Amount,
  AmountField,
  AmountSummary,
  AppFrame,
  Autocomplete,
  BarList,
  Button,
  Card,
  CardHeader,
  CategoryBar,
  CategoryIcon,
  DateField,
  Dialog,
  Facts,
  Field,
  Grid,
  IconButton,
  type IconName,
  Inline,
  ItemList,
  ListItem,
  Menu,
  MenuItem,
  MonthCount,
  MonthStrip,
  Notice,
  PageHeader,
  PageLayout,
  Segmented,
  SidePanel,
  Stack,
  StepperField,
  TabBar,
  Table,
  type TableColumn,
  TableGroupHeader,
  TableHeader,
  TableRow,
  Text,
  TextField,
  TextLink,
  useFormat,
} from '.';

/** Whole pages put together from the parts. Start a new screen from the nearest one. */
const meta = {
  title: 'Start here/Assemblies',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

type Category = {
  id: string;
  name: string;
  icon: IconName;
  budgeted: number;
  spent: number;
  balance: number;
  share: number;
};

const categories: Category[] = [
  {
    id: 'groceries',
    name: 'Groceries',
    icon: 'basket',
    budgeted: 52000,
    spent: 38815,
    balance: 16425,
    share: 0.3,
  },
  {
    id: 'eating-out',
    name: 'Eating out',
    icon: 'cutlery',
    budgeted: 16000,
    spent: 18730,
    balance: -780,
    share: -0.05,
  },
  {
    id: 'coffee',
    name: 'Coffee',
    icon: 'cup',
    budgeted: 3500,
    spent: 2280,
    balance: 1220,
    share: 0.35,
  },
  {
    id: 'lunch',
    name: 'Lunch at work',
    icon: 'sandwich',
    budgeted: 9000,
    spent: 4500,
    balance: 5235,
    share: 0.53,
  },
];

const columns: TableColumn[] = [
  { id: 'picture', label: '', width: 'picture' },
  { id: 'name', label: '', width: 'text' },
  { id: 'bar', label: 'Left', width: 'bar' },
  { id: 'budgeted', label: 'Budgeted', width: 'amountWide', align: 'end' },
  { id: 'spent', label: 'Spent', width: 'amountWide', align: 'end' },
  { id: 'balance', label: 'Balance', width: 'amountWide', align: 'end' },
];

function PictureOf({
  category,
  size,
}: {
  category: Category;
  size?: 26 | 30 | 32;
}) {
  return (
    <CategoryIcon
      hue={category.balance < 0 ? 'red' : 'leaf'}
      icon={category.icon}
      size={size}
    />
  );
}

function BudgetTable({ onOpen }: { onOpen: (category: Category) => void }) {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <Table label="December 2026" columns={columns}>
      <TableHeader
        title="All of December"
        actions={
          <IconButton icon="note" label="Add note" size="row" look="quiet" />
        }
        cells={{
          bar: <CategoryBar share={0.7} />,
          budgeted: <Amount value={330500} fraction="hide" />,
          spent: <Amount value={240821} fraction="hide" />,
          balance: <Amount value={551600} fraction="hide" size="title" />,
        }}
      />
      <Card inset="list">
        <TableGroupHeader
          title="Food"
          isOpen={isOpen}
          onToggle={() => setIsOpen(!isOpen)}
          actions={
            <Menu
              label="Food"
              trigger={
                <IconButton icon="more" label="More" size="row" look="quiet" />
              }
            >
              <MenuItem>Add category</MenuItem>
              <MenuItem>Rename group</MenuItem>
            </Menu>
          }
          cells={{
            budgeted: (
              <Amount
                value={80500}
                fraction="hide"
                tone="dim"
                weight="regular"
              />
            ),
            spent: (
              <Amount
                value={64300}
                fraction="hide"
                tone="dim"
                weight="regular"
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
                picture: <PictureOf category={category} />,
                name: (
                  <TextLink look="plain" onPress={() => onOpen(category)}>
                    <Text tone="mid">{category.name}</Text>
                  </TextLink>
                ),
                bar: <CategoryBar hue="leaf" share={category.share} />,
                budgeted: <Amount value={category.budgeted} fraction="hide" />,
                spent: (
                  <Amount
                    value={category.spent}
                    fraction="hide"
                    tone="dim"
                    weight="regular"
                  />
                ),
                balance: (
                  <Amount
                    value={category.balance}
                    fraction="hide"
                    tone="balance"
                  />
                ),
              }}
            />
          ))}
      </Card>
    </Table>
  );
}

function CategoryPanel({
  category,
  onClose,
}: {
  category: Category | null;
  onClose: () => void;
}) {
  const [budgeted, setBudgeted] = useState(52000);
  return (
    <SidePanel
      title={category?.name ?? ''}
      isOpen={category !== null}
      onOpenChange={onClose}
      picture={category && <PictureOf category={category} size={32} />}
    >
      <AmountSummary
        title="Balance"
        isTitleShown={false}
        value={category?.balance ?? 0}
        tone="negative"
        aside={<Text>left</Text>}
        end={<Button>Move money</Button>}
      />
      <Stack gap={4}>
        <CategoryBar hue="leaf" share={category?.share ?? 0} />
        <Inline justify="between">
          <Text size="small" tone="mid" weight="medium">
            30% left
          </Text>
          <Text size="small" tone="mid" weight="medium">
            of $552.40
          </Text>
        </Inline>
      </Stack>
      <StepperField
        label="Budgeted"
        value={budgeted}
        step={1000}
        onChange={setBudgeted}
      />
      <Facts
        facts={[
          { id: 'from', label: 'From Nov', value: 3240 },
          { id: 'spent', label: 'Spent', value: -(category?.spent ?? 0) },
        ]}
      />
    </SidePanel>
  );
}

const months = [
  { month: '2026-10' },
  { month: '2026-11' },
  { month: '2026-12', alert: 'Overspent' },
  { month: '2027-01' },
];

/** A list with everything about one row in a panel at the side. */
export const ListWithPanel: Story = {
  render: function ListWithPanel() {
    const [opened, setOpened] = useState<Category | null>(null);
    return (
      <PageLayout
        header={
          <PageHeader
            title="Budget"
            beside={
              <MonthStrip
                label="Month"
                months={months}
                current="2026-12"
                selected={['2026-12']}
                onChange={() => undefined}
              />
            }
            actions={
              <>
                <MonthCount value={1} onChange={() => undefined} />
                <Button icon="plus">Add transaction</Button>
                <IconButton icon="more" label="More" look="quiet" />
              </>
            }
          />
        }
        side={
          <>
            <Card>
              <Stack gap={12}>
                <AmountSummary title="To Budget" value={14800} />
                <Inline layout="equal">
                  <Button variant="main">Assign to a category</Button>
                  <Button>Hold for next month</Button>
                </Inline>
                <Notice
                  icon="cutlery"
                  amount={-780}
                  action={<Button size="small">Cover</Button>}
                >
                  Eating out
                </Notice>
                <Facts
                  fraction="hide"
                  facts={[
                    { id: 'funds', label: 'Available funds', value: 346530 },
                    { id: 'over', label: 'Overspent in Nov', value: -1230 },
                    { id: 'budgeted', label: 'Budgeted', value: -330500 },
                  ]}
                />
              </Stack>
            </Card>
            <Card isStretched>
              <Stack gap={16}>
                <Segmented
                  label="Show"
                  isFullWidth
                  value="now"
                  choices={[
                    { id: 'now', label: 'So far' },
                    { id: 'days', label: 'Days' },
                    { id: 'biggest', label: 'Biggest' },
                    { id: 'months', label: 'Months' },
                  ]}
                  onChange={() => undefined}
                />
                <AmountSummary
                  title="Spent in December"
                  value={240821}
                  aside={<Text>of $2,805</Text>}
                  detail="$397 left, $79 a day for 5 days"
                />
              </Stack>
              <BarList
                label="Spent so far"
                kind="progress"
                today={{ share: 0.84, label: 'Today' }}
                ofLabel={amount => <>of {amount}</>}
                items={[
                  {
                    id: 'all',
                    label: 'Everything',
                    hue: 'gray',
                    value: 240821,
                    of: 280500,
                  },
                  {
                    id: 'food',
                    label: 'Food',
                    hue: 'leaf',
                    value: 64300,
                    of: 80500,
                  },
                  {
                    id: 'home',
                    label: 'Home',
                    hue: 'sky',
                    value: 135600,
                    of: 140800,
                  },
                  {
                    id: 'around',
                    label: 'Getting around',
                    hue: 'amber',
                    value: 15400,
                    of: 25400,
                  },
                  {
                    id: 'life',
                    label: 'Life',
                    hue: 'plum',
                    value: 25500,
                    of: 33800,
                  },
                ]}
              />
            </Card>
          </>
        }
      >
        <BudgetTable onOpen={setOpened} />
        <CategoryPanel category={opened} onClose={() => setOpened(null)} />
      </PageLayout>
    );
  },
};

/** A form in a dialog. The first button sends it, and so does Enter. */
export const DialogWithForm: Story = {
  render: function DialogWithForm() {
    const [isOpen, setIsOpen] = useState(true);
    const [direction, setDirection] = useState('payment');
    const [amount, setAmount] = useState<number | null>(3440);
    const [payee, setPayee] = useState<string | null>('lidl');
    const [day, setDay] = useState('2026-12-26');
    const [notes, setNotes] = useState('');
    return (
      <>
        <Button icon="plus" onPress={() => setIsOpen(true)}>
          Add transaction
        </Button>
        <Dialog
          title="Add transaction"
          size="medium"
          isOpen={isOpen}
          onOpenChange={setIsOpen}
          onSubmit={() => setIsOpen(false)}
          actions={
            <>
              <Button
                variant="main"
                size="large"
                type="submit"
                isDisabled={amount === null}
              >
                Add
              </Button>
              <Button size="large">Add another</Button>
            </>
          }
        >
          <AmountField
            label="Amount"
            look="large"
            value={amount}
            onChange={setAmount}
          />
          <Field label="Direction">
            <Segmented
              label="Direction"
              isFullWidth
              value={direction}
              choices={[
                { id: 'payment', label: 'Payment' },
                { id: 'deposit', label: 'Deposit' },
              ]}
              onChange={setDirection}
            />
          </Field>
          <Grid>
            <Autocomplete
              label="Payee"
              value={payee}
              groups={[
                {
                  label: 'Payees',
                  options: [
                    { id: 'lidl', label: 'Lidl' },
                    { id: 'etsy', label: 'Etsy' },
                  ],
                },
              ]}
              onChange={setPayee}
              onCreate={() => undefined}
            />
            <DateField label="Date" value={day} onChange={setDay} />
          </Grid>
          <TextField label="Notes" value={notes} onChange={setNotes} />
        </Dialog>
      </>
    );
  },
};

/** The same budget on a phone: a list with bars, and the tabs at the bottom. */
export const PhonePage: Story = {
  globals: { viewport: { value: 'phone' } },
  render: function PhonePage() {
    const { formatAmount } = useFormat();
    return (
      <AppFrame
        page={{ id: '/budget', order: 0, depth: 0 }}
        sidebar={null}
        tabBar={
          <TabBar
            currentId="budget"
            onAdd={() => undefined}
            items={[
              { id: 'budget', label: 'Budget', icon: 'wallet', href: '#' },
              {
                id: 'accounts',
                label: 'Accounts',
                icon: 'bank-columns',
                href: '#',
              },
              {
                id: 'reports',
                label: 'Reports',
                icon: 'chart-columns',
                href: '#',
              },
              { id: 'more', label: 'More', icon: 'more', href: '#' },
            ]}
          />
        }
      >
        <PageLayout
          header={
            <PageHeader
              title="December"
              titleAction={
                <IconButton
                  icon="note"
                  label="Add note"
                  size="row"
                  look="quiet"
                />
              }
              actions={
                <>
                  <IconButton icon="chevron-left" label="November" />
                  <IconButton icon="chevron-right" label="January" />
                </>
              }
            />
          }
        >
          <Card>
            <Stack gap={8}>
              <AmountSummary
                title="To Budget"
                onTitlePress={() => undefined}
                value={14800}
                end={<Button variant="main">Assign</Button>}
              />
              <Notice
                icon="cutlery"
                amount={-780}
                action={<Button size="small">Cover</Button>}
              >
                Eating out
              </Notice>
            </Stack>
          </Card>
          <Card inset="list">
            <CardHeader
              title="Food"
              amountLabel="Balance"
              amount={22100}
              onToggle={() => undefined}
            />
            <ItemList label="Food">
              {categories.map(category => (
                <ListItem
                  key={category.id}
                  picture={<PictureOf category={category} size={30} />}
                  name={category.name}
                  detail={`${formatAmount(category.budgeted, { fraction: 'hide' })} budgeted, ${formatAmount(category.spent, { fraction: 'hide' })} spent`}
                  amount={category.balance}
                  amountTone="balance"
                  fraction="hide"
                  state={
                    category.balance < 0 && (
                      <Text size="small" tone="faint" weight="medium">
                        over
                      </Text>
                    )
                  }
                  bar={<CategoryBar hue="leaf" share={category.share} />}
                  onPress={() => undefined}
                />
              ))}
            </ItemList>
          </Card>
        </PageLayout>
      </AppFrame>
    );
  },
};
