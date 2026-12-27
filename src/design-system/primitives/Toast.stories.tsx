import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from './Button';
import { Inline } from './Inline';
import { toast, Toaster } from './Toast';

const meta = {
  title: 'Primitives/Over the page/Toast',
  component: Toaster,
} satisfies Meta<typeof Toaster>;
export default meta;

type Story = StoryObj<typeof meta>;

/** `Toaster` stands once in the app. `toast()` works from anywhere. */
export const Default: Story = {
  render: () => (
    <>
      <Inline>
        <Button
          onPress={() =>
            toast({
              text: 'Eating out is covered with $7.80',
              action: { label: 'Undo', onPress: () => undefined },
            })
          }
        >
          Cover
        </Button>
        <Button
          onPress={() =>
            toast({
              kind: 'problem',
              text: 'This device has another key than the server',
              action: { label: 'Enter password', onPress: () => undefined },
            })
          }
        >
          Sync
        </Button>
      </Inline>
      <Toaster />
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Cover' }));
  },
};
/** Stays until it is closed or put right. */
export const Problem: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Sync' }));
  },
};
