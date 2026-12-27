import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../primitives/Button';
import { IconButton } from '../primitives/IconButton';
import { NumberField } from '../primitives/NumberField';
import { Select } from '../primitives/Select';

import { FieldLine } from './FieldLine';
import { FieldPanel } from './FieldPanel';

const meta = {
  title: 'Composed/Cards and lists/FieldPanel',
  component: FieldPanel,
} satisfies Meta<typeof FieldPanel>;
export default meta;

type Story = StoryObj<typeof meta>;

const ignore = () => undefined;
const units = [
  { id: 'month', label: 'month' },
  { id: 'day', label: 'day' },
];

export const Default: Story = {
  args: {
    label: 'Repeats',
    children: (
      <>
        <FieldLine label="Every">
          <NumberField
            label="Every"
            isLabelHidden
            value={1}
            onChange={ignore}
          />
          <Select
            label="Unit"
            isLabelHidden
            value="month"
            options={units}
            onChange={ignore}
          />
        </FieldLine>
        <FieldLine
          label="On the"
          end={
            <IconButton icon="close" label="Remove" size="row" look="quiet" />
          }
        >
          <Select
            label="Day"
            isLabelHidden
            value="day"
            options={units}
            onChange={ignore}
          />
        </FieldLine>
        <FieldLine>
          <Button size="small" icon="plus">
            Day
          </Button>
        </FieldLine>
      </>
    ),
  },
};
