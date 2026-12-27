import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { LinkProvider } from './LinkProvider';
import { Stack } from './Stack';
import { Text } from './Text';
import { TextLink } from './TextLink';

const meta = {
  title: 'Primitives/Navigation/LinkProvider',
  component: LinkProvider,
  args: { navigate: () => undefined, children: null },
} satisfies Meta<typeof LinkProvider>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Render() {
    const [address, setAddress] = useState('/budget');
    return (
      <LinkProvider navigate={setAddress}>
        <Stack gap={8}>
          <Text>{address}</Text>
          <TextLink href="/payees">Payees</TextLink>
        </Stack>
      </LinkProvider>
    );
  },
};
