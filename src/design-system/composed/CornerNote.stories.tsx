import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../primitives/Button';
import { Text } from '../primitives/Text';

import { CornerNote } from './CornerNote';

const meta = {
  title: 'Composed/Messages/CornerNote',
  component: CornerNote,
} satisfies Meta<typeof CornerNote>;
export default meta;

type Story = StoryObj<typeof meta>;

/** It stays until it is closed. */
export const Default: Story = {
  args: {
    label: 'Feedback',
    children: (
      <>
        <Text weight="medium">Is something confusing?</Text>
        <Text size="small" tone="mid">
          A few words help.
        </Text>
      </>
    ),
    action: <Button size="small">Send feedback</Button>,
    onClose: () => undefined,
  },
};
