import type { Meta, StoryObj } from '@storybook/react-vite';

import { AccountItem } from '../primitives/AccountItem';
import { Card } from '../primitives/Card';
import { IconButton } from '../primitives/IconButton';
import { MenuItem } from '../primitives/MenuItem';
import { NavItem } from '../primitives/NavItem';
import { ResizablePanel } from '../primitives/ResizablePanel';
import { Text } from '../primitives/Text';

import { AppFrame } from './AppFrame';
import { PageHeader } from './PageHeader';
import { PageLayout } from './PageLayout';
import { Sidebar } from './Sidebar';
import { TabBar } from './TabBar';

const meta = {
  title: 'Composed/Page/AppFrame',
  component: AppFrame,
} satisfies Meta<typeof AppFrame>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    page: { id: '/budget', order: 0, depth: 0 },
    sidebar: (
      <ResizablePanel
        label="Width of the sidebar"
        width={264}
        onResize={() => undefined}
      >
        <Sidebar
          title="Home"
          menu={<MenuItem>Rename</MenuItem>}
          tools={
            <>
              <IconButton
                icon="search"
                label="Search"
                size="row"
                look="quiet"
              />
              <IconButton
                icon="eye"
                label="Hide amounts"
                size="row"
                look="quiet"
              />
            </>
          }
          pages={
            <>
              <NavItem icon="wallet" href="#" isCurrent>
                Budget
              </NavItem>
              <NavItem icon="chart-columns" href="#" isCurrent={false}>
                Reports
              </NavItem>
              <NavItem icon="calendar-clock" href="#" isCurrent={false}>
                Schedules
              </NavItem>
            </>
          }
          accounts={
            <>
              <AccountItem
                name="Accounts"
                level="total"
                balance={2021379}
                href="#"
              />
              <AccountItem
                name="On budget"
                level="section"
                balance={566400}
                href="#"
              />
              <AccountItem name="Savings" balance={386200} href="#" />
              <AccountItem
                name="Checking"
                balance={221436}
                bank="linked"
                href="#"
              />
            </>
          }
          footer={
            <Text size="small" tone="soft" weight="medium">
              Synced just now
            </Text>
          }
        />
      </ResizablePanel>
    ),
    tabBar: (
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
          { id: 'reports', label: 'Reports', icon: 'chart-columns', href: '#' },
          { id: 'more', label: 'More', icon: 'more', href: '#' },
        ]}
      />
    ),
    children: (
      <PageLayout
        header={<PageHeader title="Budget" />}
        side={<Card>To Budget</Card>}
      >
        <Card>Food</Card>
      </PageLayout>
    ),
  },
  parameters: { layout: 'fullscreen' },
};
