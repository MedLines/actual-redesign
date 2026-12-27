import type { Meta, StoryObj } from '@storybook/react-vite';

import { AmountSummary } from '../composed/AmountSummary';
import { Facts } from '../composed/Facts';

import { Button } from './Button';
import { CategoryBar } from './CategoryBar';
import { CategoryIcon } from './CategoryIcon';
import { IconButton } from './IconButton';
import { SidePanel } from './SidePanel';
import { StepperField } from './StepperField';
import { Text } from './Text';

const meta = {
  title: 'Primitives/Over the page/SidePanel',
  component: SidePanel,
} satisfies Meta<typeof SidePanel>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Category: Story = {
  args: {
    title: 'Groceries',
    isOpen: true,
    onOpenChange: () => undefined,
    picture: <CategoryIcon hue="leaf" icon="basket" size={32} />,
    headerActions: <IconButton icon="more" label="More" />,
    children: (
      <>
        <AmountSummary
          title="Balance"
          value={16425}
          aside={<Text>left</Text>}
          end={<Button>Move money</Button>}
        />
        <CategoryBar share={0.3} hue="leaf" />
        <StepperField
          label="Budgeted"
          value={52000}
          step={1000}
          onChange={() => undefined}
        />
        <Facts
          facts={[
            { id: 'from', label: 'From Nov', value: 3240 },
            { id: 'spent', label: 'Spent', value: 38815 },
          ]}
        />
      </>
    ),
  },
};
