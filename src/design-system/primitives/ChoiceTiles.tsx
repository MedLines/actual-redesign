import { Label, Radio, RadioGroup } from 'react-aria-components';

import { css } from '@emotion/css';

import { labelClass } from '../internal/styles';
import { media, theme } from '../theme';

import { VisuallyHidden } from './VisuallyHidden';

const { color, corner, size, space, weight } = theme;

type ChoiceTilesProps<Id extends string> = {
  label: string;
  /** Keeps the label for screen readers only, where the title already says it. */
  isLabelHidden?: boolean;
  value: Id | null;
  /** `pills` for up to six words, `tiles` in equal columns for more. */
  look?: 'pills' | 'tiles';
  choices: readonly { id: Id; label: string }[];
  onChange: (value: Id) => void;
};

const groupClasses = {
  pills: css({ display: 'flex', flexWrap: 'wrap', gap: space[8] }),
  tiles: css({
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: space[8],
    [media.phone]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
  }),
};
const choiceClass = css({
  display: 'flex',
  alignItems: 'center',
  minHeight: size.control,
  fontWeight: weight.medium,
  cursor: 'pointer',
  '&&[data-selected]': {
    background: color.action,
    boxShadow: 'none',
    color: color.onAction,
  },
  '&[data-focus-visible]': {
    outline: `2px solid ${color.focus}`,
    outlineOffset: '2px',
  },
});
const looks = {
  pills: css({
    padding: `0 ${space[16]}`,
    borderRadius: corner.full,
    boxShadow: `inset 0 0 0 1px ${color.line}`,
    '&[data-hovered]': { background: color.hover },
  }),
  tiles: css({
    padding: `${space[4]} ${space[8]}`,
    borderRadius: corner.row,
    background: color.fill,
    '&[data-hovered]': { background: color.fillHover },
  }),
};

/** Short choices that take more than one line: periods, or kinds of report. In one line, `Segmented` fits better. */
export function ChoiceTiles<Id extends string>({
  label,
  isLabelHidden = false,
  look = 'pills',
  value,
  choices,
  onChange,
}: ChoiceTilesProps<Id>) {
  return (
    <RadioGroup value={value} onChange={next => onChange(next as Id)}>
      {isLabelHidden ? (
        <VisuallyHidden>
          <Label>{label}</Label>
        </VisuallyHidden>
      ) : (
        <Label className={labelClass}>{label}</Label>
      )}
      <div className={groupClasses[look]}>
        {choices.map(choice => (
          <Radio
            key={choice.id}
            value={choice.id}
            className={`${choiceClass} ${looks[look]}`}
          >
            {choice.label}
          </Radio>
        ))}
      </div>
    </RadioGroup>
  );
}
