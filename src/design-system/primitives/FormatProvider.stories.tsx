import type { Meta, StoryObj } from '@storybook/react-vite';

import { Amount } from './Amount';
import { FormatProvider, useFormat } from './FormatProvider';
import { Stack } from './Stack';
import { Text } from './Text';

import { getCurrency } from '@/lib/currencies';

const meta = {
  title: 'Primitives/Text and pictures/FormatProvider',
  component: FormatProvider,
  args: { children: null },
} satisfies Meta<typeof FormatProvider>;
export default meta;

type Story = StoryObj<typeof meta>;

function Example() {
  const { formatAmount, formatDate } = useFormat();
  return (
    <Stack align="start">
      <Amount value={123456} size="display" />
      <Text>
        {`Hold ${formatAmount(14800)} until ${formatDate('2026-12-31')}`}
      </Text>
    </Stack>
  );
}
export const Dollars: Story = { args: { children: <Example /> } };
export const Francs: Story = {
  args: {
    children: <Example />,
    datePattern: 'dd.MM.yyyy',
    money: {
      currency: getCurrency('CHF'),
      numberFormat: 'apostrophe-dot',
      hideFraction: false,
      symbolPosition: 'before',
      spaceBetweenAmountAndSymbol: true,
    },
  },
};
