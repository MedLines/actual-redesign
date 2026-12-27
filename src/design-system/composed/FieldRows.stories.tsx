import type { Meta, StoryObj } from '@storybook/react-vite';

import { DateField } from '../primitives/DateField';
import { Field } from '../primitives/Field';
import { Select } from '../primitives/Select';
import { Switch } from '../primitives/Switch';
import { TextField } from '../primitives/TextField';

import { FieldRows } from './FieldRows';

const meta = {
  title: 'Composed/Cards and lists/FieldRows',
  component: FieldRows,
} satisfies Meta<typeof FieldRows>;
export default meta;

type Story = StoryObj<typeof meta>;

const ignore = () => undefined;

export const Default: Story = {
  args: {
    children: (
      <>
        <TextField
          label="Payee"
          value=""
          placeholder="Who did you pay?"
          error="Choose a payee"
          onChange={ignore}
        />
        <Select
          label="Account"
          value="savings"
          options={[{ id: 'savings', label: 'Savings' }]}
          onChange={ignore}
        />
        <DateField label="Date" value="2026-12-26" onChange={ignore} />
        <Field label="Cleared">
          <Switch label="Cleared" isSelected={false} onChange={ignore} />
        </Field>
      </>
    ),
  },
};
