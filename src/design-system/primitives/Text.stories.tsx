import type { Meta, StoryObj } from '@storybook/react-vite';

import { Stack } from './Stack';
import { Text } from './Text';

const meta = {
  title: 'Primitives/Text and pictures/Text',
  component: Text,
} satisfies Meta<typeof Text>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { children: 'Lowest Checking gets, Dec 28' },
};
/** Strongest first. */
export const Tones: Story = {
  args: { children: '' },
  render: () => (
    <Stack gap={4}>
      <Text tone="ink">ink</Text>
      <Text tone="mid">mid</Text>
      <Text tone="soft">soft</Text>
      <Text tone="dim">dim</Text>
      <Text tone="faint">faint</Text>
      <Text tone="negative">negative</Text>
      <Text tone="positive">positive</Text>
      <Text tone="due">due</Text>
    </Stack>
  ),
};
export const Sizes: Story = {
  args: { children: '' },
  render: () => (
    <Stack gap={4}>
      <Text size="title" weight="medium">
        Title 18
      </Text>
      <Text>Body 15</Text>
      <Text size="small">Small 13</Text>
    </Stack>
  ),
};
