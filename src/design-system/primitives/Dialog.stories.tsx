import type { Meta, StoryObj } from '@storybook/react-vite';

import { AmountField } from './AmountField';
import { Button } from './Button';
import { DateField } from './DateField';
import { Dialog } from './Dialog';
import { Grid } from './Grid';
import { Text } from './Text';
import { TextField } from './TextField';

const meta = {
  title: 'Primitives/Over the page/Dialog',
  component: Dialog,
  args: { title: '', isOpen: true, onOpenChange: () => undefined },
} satisfies Meta<typeof Dialog>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Form: Story = {
  args: {
    title: 'Add transaction',
    isOpen: true,
    onOpenChange: () => undefined,
    size: 'medium',
    onSubmit: () => undefined,
    children: (
      <>
        <AmountField
          label="Amount"
          look="large"
          value={3440}
          onChange={() => undefined}
        />
        <Grid>
          <TextField label="Payee" value="Lidl" onChange={() => undefined} />
          <DateField
            label="Date"
            value="2026-12-26"
            onChange={() => undefined}
          />
        </Grid>
        <TextField label="Notes" value="" onChange={() => undefined} />
      </>
    ),
    actions: (
      <>
        <Button variant="main" size="large" type="submit">
          Add
        </Button>
        <Button size="large">Add another</Button>
      </>
    ),
  },
};
/** Says what will happen. The main button repeats the verb. */
export const Alert: Story = {
  args: {
    title: 'Reset sync?',
    kind: 'alert',
    isOpen: true,
    onOpenChange: () => undefined,
    children: (
      <Text tone="mid" weight="medium">
        The budget gets a new sync ID. Your other devices have to download it
        again.
      </Text>
    ),
    actions: (
      <>
        <Button variant="main" size="large">
          Reset sync
        </Button>
        <Button size="large">Cancel</Button>
      </>
    ),
  },
};
/** For columns or a table. */
export const Wide: Story = {
  args: {
    title: 'Move money',
    size: 'wide',
    children: <Text as="p">Room for three columns.</Text>,
  },
};
/** A long form fills the screen of a phone. */
export const PageOnAPhone: Story = {
  args: { ...Form.args, phoneLook: 'page' },
};
