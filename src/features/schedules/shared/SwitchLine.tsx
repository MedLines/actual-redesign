import { Inline, Switch, Text } from '@/design-system';

type SwitchLineProps = {
  label: string;
  isSelected: boolean;
  onChange: (isSelected: boolean) => void;
};

/** A yes or no at the end of a form. */
export function SwitchLine({ label, isSelected, onChange }: SwitchLineProps) {
  return (
    <Inline justify="between">
      <Text weight="medium">{label}</Text>
      <Switch label={label} isSelected={isSelected} onChange={onChange} />
    </Inline>
  );
}
