import type { Meta, StoryObj } from '@storybook/react-vite';

import { Inline } from './Inline';
import { Tag } from './Tag';

const meta = {
  title: 'Primitives/Text and pictures/Tag',
  component: Tag,
} satisfies Meta<typeof Tag>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { name: 'work', hue: 'sky' } };
export const Pressable: Story = {
  args: { name: 'christmas', hue: 'amber', onPress: () => undefined },
};
export const LongName: Story = {
  args: { name: '' },
  render: () => (
    <Inline>
      <Tag name="a-very-long-tag-that-somebody-really-gave" hue="plum" />
      <Tag name="tax" />
    </Inline>
  ),
};
