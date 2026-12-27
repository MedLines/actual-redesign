import type { Meta, StoryObj } from '@storybook/react-vite';

import { NumberField } from '../primitives/NumberField';

import { FieldLine } from './FieldLine';
import { FieldPanel } from './FieldPanel';

const meta = {
  title: 'Composed/Cards and lists/FieldLine',
  component: FieldLine,
} satisfies Meta<typeof FieldLine>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Every',
    children: (
      <NumberField
        label="Every"
        isLabelHidden
        value={2}
        unit="weeks"
        onChange={() => undefined}
      />
    ),
  },
  render: args => (
    <FieldPanel label="Repeats">
      <FieldLine {...args} />
    </FieldPanel>
  ),
};
