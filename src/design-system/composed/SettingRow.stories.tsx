import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../primitives/Button';
import { Card } from '../primitives/Card';
import { Select } from '../primitives/Select';
import { Switch } from '../primitives/Switch';

import { SettingRow } from './SettingRow';

const meta = {
  title: 'Composed/Cards and lists/SettingRow',
  component: SettingRow,
} satisfies Meta<typeof SettingRow>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: '', children: null },
  render: () => (
    <Card inset="rows">
      <SettingRow label="Hide amounts">
        <Switch label="Hide amounts" isSelected onChange={() => undefined} />
      </SettingRow>
      <SettingRow label="First day of the week">
        <Select
          label="First day of the week"
          isLabelHidden
          look="quiet"
          value="0"
          options={[
            { id: '0', label: 'Sunday' },
            { id: '1', label: 'Monday' },
          ]}
          onChange={() => undefined}
        />
      </SettingRow>
      <SettingRow
        label="Whole budget"
        description="532 transactions in one file"
      >
        <Button size="small">Export data</Button>
      </SettingRow>
    </Card>
  ),
};
