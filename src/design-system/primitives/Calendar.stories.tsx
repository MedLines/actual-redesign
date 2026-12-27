import { css } from '@emotion/css';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { theme } from '../theme';

import { Calendar } from './Calendar';

const meta = {
  title: 'Primitives/Fields/Calendar',
  component: Calendar,
} satisfies Meta<typeof Calendar>;
export default meta;

type Story = StoryObj<typeof meta>;

/** On the dark surface it opens on. */
export const Default: Story = {
  args: {
    label: 'Date',
    value: '2026-12-26',
    min: '2026-12-03',
    onChange: () => undefined,
  },
  decorators: [
    Story => (
      <div
        className={css({
          width: 'fit-content',
          borderRadius: theme.corner.list,
          background: theme.color.popover,
          color: theme.color.onPopover,
        })}
      >
        <Story />
      </div>
    ),
  ],
};
