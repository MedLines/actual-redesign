import type { ReactNode } from 'react';
import { Label, Radio, RadioGroup } from 'react-aria-components';

import { css } from '@emotion/css';

import { labelClass } from '../internal/styles';
import { theme } from '../theme';

const { color, corner, space, text, weight } = theme;

export type Choice<Id extends string> = {
  id: Id;
  label: string;
  /** A line that helps to choose. */
  description?: ReactNode;
  /** One word beside the label, such as the usual choice. */
  note?: string;
};

type ChoiceListProps<Id extends string> = {
  label: string;
  value: Id;
  choices: readonly Choice<Id>[];
  onChange: (value: Id) => void;
};

const listClass = css({ display: 'grid', gap: space[4] });
const choiceClass = css({
  display: 'flex',
  gap: space[12],
  padding: `${space[8]} 0`,
  cursor: 'pointer',
});
const dotClass = css({
  flex: 'none',
  width: '19px',
  height: '19px',
  borderRadius: corner.full,
  boxShadow: `inset 0 0 0 1.5px ${color.inkFaint}`,
  '[data-selected] > &': {
    background: color.card,
    boxShadow: `inset 0 0 0 5.5px ${color.ink}`,
  },
  '[data-focus-visible] > &': {
    outline: `2px solid ${color.focus}`,
    outlineOffset: '2px',
  },
});
const nameClass = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: space[8],
  fontSize: text.body,
  fontWeight: weight.medium,
  lineHeight: space[20],
});
const noteClass = css({
  padding: `0 ${space[8]}`,
  borderRadius: corner.full,
  background: color.track,
  color: color.inkMid,
  fontSize: text.small,
  fontWeight: weight.regular,
});
const descriptionClass = css({
  display: 'block',
  marginTop: space[4],
  color: color.inkDim,
  fontSize: text.small,
  lineHeight: space[20],
  textWrap: 'pretty',
});

/** One of a few choices that need a line of explanation. Without one, `Segmented` or `Select` is shorter. */
export function ChoiceList<Id extends string>({
  label,
  value,
  choices,
  onChange,
}: ChoiceListProps<Id>) {
  return (
    <RadioGroup value={value} onChange={next => onChange(next as Id)}>
      <Label className={labelClass}>{label}</Label>
      <div className={listClass}>
        {choices.map(choice => (
          <Radio key={choice.id} value={choice.id} className={choiceClass}>
            <span className={dotClass} />
            <span>
              <span className={nameClass}>
                {choice.label}
                {choice.note && (
                  <span className={noteClass}>{choice.note}</span>
                )}
              </span>
              {choice.description !== undefined && (
                <span className={descriptionClass}>{choice.description}</span>
              )}
            </span>
          </Radio>
        ))}
      </div>
    </RadioGroup>
  );
}
