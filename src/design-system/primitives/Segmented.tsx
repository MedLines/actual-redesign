import {
  SelectionIndicator,
  ToggleButton,
  ToggleButtonGroup,
} from 'react-aria-components';

import {
  segmentClass,
  segmentedTrackClass,
  segmentLabelClass,
  segmentPillClass,
  type SegmentedSurface,
} from '../internal/segmentedStyles';

type SegmentedProps<Id extends string> = {
  /** What it chooses, for screen readers. */
  label: string;
  value: Id;
  /** Two to five short words. For more use `Select`. */
  choices: readonly { id: Id; label: string; isDisabled?: boolean }[];
  /** What it stands on, so the track can be seen. */
  surface?: SegmentedSurface;
  /** Fills the card it stands on. In a `SettingRow` it is as wide as a `Select`. */
  isFullWidth?: boolean;
  onChange: (value: Id) => void;
};

/** Switches between a few ways to see or set the same thing. For parts of a page use `Tabs`. */
export function Segmented<Id extends string>({
  label,
  value,
  choices,
  surface = 'card',
  isFullWidth = false,
  onChange,
}: SegmentedProps<Id>) {
  return (
    <ToggleButtonGroup
      className={segmentedTrackClass(surface, isFullWidth)}
      aria-label={label}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[value]}
      onSelectionChange={keys => {
        const [next] = keys;
        if (next !== undefined) onChange(next as Id);
      }}
    >
      {choices.map(choice => (
        <ToggleButton
          key={choice.id}
          id={choice.id}
          className={segmentClass}
          isDisabled={choice.isDisabled}
        >
          <SelectionIndicator className={segmentPillClass} />
          <span className={segmentLabelClass}>{choice.label}</span>
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
