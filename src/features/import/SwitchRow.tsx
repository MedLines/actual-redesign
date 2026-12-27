import { SettingRow, Switch } from '@/design-system';

type SwitchRowProps = {
  label: string;
  isSelected: boolean;
  onChange: (isSelected: boolean) => void;
};

export function SwitchRow({ label, ...choice }: SwitchRowProps) {
  return (
    <SettingRow label={label}>
      <Switch label={label} {...choice} />
    </SettingRow>
  );
}
