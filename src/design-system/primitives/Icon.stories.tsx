import type { Meta, StoryObj } from '@storybook/react-vite';

import { Icon, iconNames } from './Icon';
import { Inline } from './Inline';
import { Text } from './Text';

const meta = {
  title: 'Primitives/Text and pictures/Icon',
  component: Icon,
} satisfies Meta<typeof Icon>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { name: 'basket', size: 20 } };
/** Every icon there is. A name that is not here is a type error. */
export const All: Story = {
  args: { name: 'plus' },
  render: () => (
    <Inline gap={24} layout="wrap">
      {iconNames.map(name => (
        <Inline key={name} gap={8}>
          <Icon name={name} size={20} />
          <Text size="small" tone="mid">
            {name}
          </Text>
        </Inline>
      ))}
    </Inline>
  ),
};
export const Turning: Story = {
  args: { name: 'sync', size: 20, isTurning: true },
};
