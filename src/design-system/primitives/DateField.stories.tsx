import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { DateField } from './DateField';

const meta = {
  title: 'Primitives/Fields/DateField',
  component: DateField,
  args: { label: 'Date', value: '2026-12-26', onChange: () => undefined },
} satisfies Meta<typeof DateField>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Default(args) {
    const [value, setValue] = useState<string | null>(args.value);
    return <DateField {...args} value={value} onChange={setValue} />;
  },
};

export const InATable: Story = {
  ...Default,
  args: { look: 'row', isLabelHidden: true },
};
/** Type the date, or press the calendar. */
export const Open: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Open calendar' }),
    );
  },
};
