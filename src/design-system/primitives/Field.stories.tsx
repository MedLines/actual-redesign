import type { Meta, StoryObj } from '@storybook/react-vite';

import { Field } from './Field';
import { Segmented } from './Segmented';

const meta = {
  title: 'Primitives/Fields/Field',
  component: Field,
  args: { label: '', children: null },
} satisfies Meta<typeof Field>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Direction',
    children: (
      <Segmented
        label="Direction"
        value="payment"
        onChange={() => undefined}
        choices={[
          { id: 'payment', label: 'Payment' },
          { id: 'deposit', label: 'Deposit' },
        ]}
      />
    ),
  },
};
