import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { AmountField } from './AmountField';

const meta = {
  title: 'Primitives/Fields/AmountField',
  component: AmountField,
  args: { label: 'Amount', value: 14800, onChange: () => undefined },
} satisfies Meta<typeof AmountField>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState(args.value);
    return <AmountField {...args} value={value} onChange={setValue} />;
  },
};

/** The amount a dialog is about, with its label inside. */
export const ToTheEnd: Story = { ...Default, args: { align: 'end' } };
export const Bar: Story = { ...Default, args: { look: 'bar' } };
export const Large: Story = {
  ...Default,
  args: { look: 'large', value: 3440 },
};
/** At the end of a line of facts. */
/** Empty, with a line as wide as the column. */
export const LargeInAColumn: Story = {
  ...Default,
  args: { look: 'large', value: null, isFullWidth: true },
};
export const Line: Story = {
  ...Default,
  args: { look: 'line', value: 0, label: 'For next month' },
};
export const InATable: Story = {
  ...Default,
  args: { look: 'row', isLabelHidden: true },
};
/** Type `120 / 3 + 5` and leave the field. What it cannot read stays, with this error. */
export const Unreadable: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText('Amount');
    await userEvent.clear(input);
    await userEvent.type(input, '12 + lunch');
    await userEvent.tab();
  },
};
/** An amount in a table until you are in it. The second one shows its box. */
export const Cell: Story = {
  args: { look: 'cell', label: 'Budgeted for groceries', fraction: 'hide' },
  render: function Cell(args) {
    const [value, setValue] = useState<number | null>(52000);
    return (
      <div style={{ width: 95 }}>
        <AmountField {...args} value={value} onChange={setValue} />
        <AmountField {...args} value={value} onChange={setValue} hasFill />
      </div>
    );
  },
};
