import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../primitives/Button';
import { Card } from '../primitives/Card';
import { SearchField } from '../primitives/SearchField';

import { Toolbar } from './Toolbar';

const meta = {
  title: 'Composed/Tools of a list/Toolbar',
  component: Toolbar,
  decorators: [
    Story => (
      <Card inset="rows">
        <Story />
      </Card>
    ),
  ],
} satisfies Meta<typeof Toolbar>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Transactions',
    children: <Button icon="filter">Filter</Button>,
    end: (
      <SearchField
        label="Search"
        look="card"
        value=""
        onChange={() => undefined}
      />
    ),
  },
};
