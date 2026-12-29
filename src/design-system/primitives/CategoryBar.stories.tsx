import type { Meta, StoryObj } from '@storybook/react-vite';

import { CategoryBar } from './CategoryBar';
import { Stack } from './Stack';

const meta = {
  title: 'Primitives/Rows and tables/CategoryBar',
  component: CategoryBar,
} satisfies Meta<typeof CategoryBar>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { share: 0.3, hue: 'leaf' } };
export const States: Story = {
  args: { share: 0 },
  render: () => (
    <Stack gap={16}>
      <CategoryBar share={0} hue="sky" label="Nothing left" />
      <CategoryBar share={0.55} hue="amber" label="55% left" />
      <CategoryBar share={1} hue="plum" label="All of it left" />
      <CategoryBar share={-0.2} label="Overspent" />
    </Stack>
  ),
};
/** Point at it, touch it or reach it with the Tab key. */
export const Tip: Story = {
  args: { share: 0.3, hue: 'leaf', tip: '30% left, $164 of $552' },
};
/** Compared with last month. */
export const Marker: Story = {
  args: { share: 0.5, hue: 'leaf', rest: 'none', marker: 0.62 },
};
export const Large: Story = {
  args: { share: 0.7, hue: 'leaf', size: 'large' },
};
/** How much of the month is over. */
export const Today: Story = {
  args: { share: 0.86, hue: 'leaf', size: 'large', today: 0.84 },
};
