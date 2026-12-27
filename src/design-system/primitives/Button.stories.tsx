import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from './Button';
import { Inline } from './Inline';
import { Stack } from './Stack';

const meta = {
  title: 'Primitives/Actions/Button',
  component: Button,
} satisfies Meta<typeof Button>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Light: Story = {
  args: { children: 'Add transaction', icon: 'plus' },
};
/** At most one in a card or a dialog. */
export const Main: Story = {
  args: { children: 'Save report', variant: 'main' },
};
/** In place of a menu button's own look. */
export const OpensMenu: Story = {
  args: { children: 'Change', endIcon: 'chevron-down' },
};
export const Danger: Story = { args: { children: 'Unlink', tone: 'danger' } };
export const Small: Story = { args: { children: 'Cover', size: 'small' } };
export const Quiet: Story = {
  args: { children: 'Add account', variant: 'quiet', icon: 'plus' },
};
export const FullWidth: Story = {
  args: { children: 'Save report', variant: 'main', isFullWidth: true },
};
export const States: Story = {
  args: { children: '' },
  render: () => (
    <Stack align="start">
      <Inline>
        <Button variant="main">Assign</Button>
        <Button>Hold</Button>
        <Button tone="danger">Delete</Button>
        <Button variant="quiet">Skip</Button>
      </Inline>
      <Inline>
        <Button variant="main" isDisabled>
          Assign
        </Button>
        <Button isDisabled>Hold</Button>
      </Inline>
      <Inline>
        <Button size="small">Small</Button>
        <Button>Regular</Button>
        <Button size="large">Large</Button>
      </Inline>
    </Stack>
  ),
};
/** Ends a row of settings like a `Select`, and opens a dialog. */
export const AsAField: Story = {
  args: { children: 'All', variant: 'field', endIcon: 'chevron-down' },
};
