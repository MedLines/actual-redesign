import type { Meta, StoryObj } from '@storybook/react-vite';

import { ActionList } from '../composed/ActionList';
import { Facts } from '../composed/Facts';

import { Sheet } from './Sheet';

const meta = {
  title: 'Primitives/Over the page/Sheet',
  component: Sheet,
} satisfies Meta<typeof Sheet>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'Residents permit',
    isOpen: true,
    onOpenChange: () => undefined,
    children: (
      <>
        <Facts
          facts={[
            { id: 'missed', label: 'Missed', value: 'Wed, Dec 23' },
            { id: 'repeats', label: 'Repeats', value: 'Monthly' },
            { id: 'left', label: 'Left after', value: 220636 },
          ]}
        />
        <ActionList
          label="Actions"
          actions={[
            { id: 'post', label: 'Post transaction' },
            { id: 'skip', label: 'Skip this date' },
            { id: 'delete', label: 'Delete', tone: 'danger' },
          ]}
        />
      </>
    ),
  },
};
