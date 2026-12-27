import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Card } from '../primitives/Card';
import { Segmented } from '../primitives/Segmented';
import { Text } from '../primitives/Text';

import { Switched } from './Switched';

const meta = {
  title: 'Composed/Page/Switched',
  component: Switched,
  args: { id: 'days', order: 0, children: null },
} satisfies Meta<typeof Switched>;
export default meta;

type Story = StoryObj<typeof meta>;
const ids = ['days', 'months'] as const;

export const UnderASegmented: Story = {
  render: function Example() {
    const [id, setId] = useState<(typeof ids)[number]>('days');
    return (
      <Card>
        <Segmented
          label="Show"
          value={id}
          choices={[
            { id: 'days', label: 'Days' },
            { id: 'months', label: 'Months' },
          ]}
          onChange={setId}
        />
        <Switched id={id} order={ids.indexOf(id)}>
          <Text as="p">
            {id === 'days' ? 'What each day cost' : 'What each month cost'}
          </Text>
        </Switched>
      </Card>
    );
  },
};
