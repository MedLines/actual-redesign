import type { Meta, StoryObj } from '@storybook/react-vite';

import { hues } from '../theme';

import { CategoryIcon } from './CategoryIcon';
import { Inline } from './Inline';

const meta = {
  title: 'Primitives/Text and pictures/CategoryIcon',
  component: CategoryIcon,
} satisfies Meta<typeof CategoryIcon>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { hue: 'leaf', icon: 'basket' } };
/** An account or a budget without a picture of its own. */
export const Letter: Story = { args: { hue: 'sky', name: 'Home', size: 40 } };
export const Solid: Story = {
  args: { hue: 'red', icon: 'cutlery', look: 'solid', size: 28 },
};
export const Hues: Story = {
  args: { hue: 'leaf' },
  render: () => (
    <Inline>
      {hues.map(hue => (
        <CategoryIcon key={hue} hue={hue} icon="tag" size={32} />
      ))}
    </Inline>
  ),
};
/** Has not happened yet. */
export const Outline: Story = {
  args: { hue: 'sky', icon: 'house', look: 'outline' },
};
