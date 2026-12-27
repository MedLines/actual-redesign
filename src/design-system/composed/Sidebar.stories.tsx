import type { Meta, StoryObj } from '@storybook/react-vite';

import { AccountItem } from '../primitives/AccountItem';
import { IconButton } from '../primitives/IconButton';
import { MenuItem } from '../primitives/MenuItem';
import { NavItem } from '../primitives/NavItem';
import { ResizablePanel } from '../primitives/ResizablePanel';
import { Text } from '../primitives/Text';

import { Sidebar } from './Sidebar';

const meta = {
  title: 'Composed/Page/Sidebar',
  component: Sidebar,
} satisfies Meta<typeof Sidebar>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { title: 'Home', menu: null, pages: null, accounts: null },
  parameters: { layout: 'fullscreen' },
  render: () => (
    <Sidebar
      title="Home"
      menu={<MenuItem>Rename</MenuItem>}
      tools={
        <>
          <IconButton icon="search" label="Search" size="row" look="quiet" />
          <IconButton icon="eye" label="Hide amounts" size="row" look="quiet" />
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
  ),
};
/** Icons only, as in a small window. */
export const Collapsed: Story = {
  ...Default,
  render: () => (
    <ResizablePanel label="Sidebar" isCollapsed onResize={() => undefined}>
      <Sidebar
        title="Home"
        isCollapsed
        menu={<MenuItem>Rename</MenuItem>}
        tools={<IconButton icon="search" label="Search" look="quiet" />}
        pages={
          <>
            <NavItem icon="wallet" href="#" isCurrent>
              Budget
            </NavItem>
            <NavItem icon="tag" href="#">
              Tags
            </NavItem>
          </>
        }
        accounts={
          <>
            <AccountItem name="Accounts" level="total" balance={0} href="#" />
            <AccountItem name="Savings" balance={386200} href="#" />
          </>
        }
        collapsedFooter={<IconButton icon="sync" label="Sync" look="quiet" />}
      />
    </ResizablePanel>
  ),
};
