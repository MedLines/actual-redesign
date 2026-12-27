import type { Meta, StoryObj } from '@storybook/react-vite';

import { CategoryIcon } from '../primitives/CategoryIcon';

import { MonthCalendar } from './MonthCalendar';

const meta = {
  title: 'Composed/Charts/MonthCalendar',
  component: MonthCalendar,
  args: { label: '', month: '2026-12', days: [] },
} satisfies Meta<typeof MonthCalendar>;
export default meta;

type Story = StoryObj<typeof meta>;

/** Green came in, orange went out. */
export const InAndOut: Story = {
  args: {
    label: 'December 2026',
    month: '2026-12',
    today: '2026-12-26',
    onSelect: () => undefined,
    days: Array.from({ length: 25 }, (_, index) => ({
      day: `2026-12-${String(index + 1).padStart(2, '0')}`,
      expenses: ((index * 37) % 11) * 900,
      income: index === 0 ? 324000 : index === 11 ? 22500 : 0,
    })),
  },
};
export const Schedules: Story = {
  args: {
    label: 'December 2026',
    month: '2026-12',
    today: '2026-12-26',
    shape: 'tall',
    days: [
      {
        day: '2026-12-23',
        note: 'Residents permit',
        content: <CategoryIcon hue="amber" icon="parking" size={22} />,
      },
      {
        day: '2026-12-28',
        note: 'Northern Water',
        content: <CategoryIcon hue="sky" icon="drop" size={22} />,
      },
    ],
  },
};
