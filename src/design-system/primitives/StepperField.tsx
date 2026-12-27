import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { labelClass } from '../internal/styles';
import { theme } from '../theme';

import { AmountField } from './AmountField';
import { IconButton } from './IconButton';

type StepperFieldProps = {
  label: string;
  /** Whole cents. */
  value: number;
  /** How much one press adds or takes, in whole cents. */
  step: number;
  onChange: (value: number) => void;
  /** After the buttons: a `Menu` with other ways to set it, its button with `size="field"`. */
  end?: ReactNode;
};

const boxClass = css({
  display: 'flex',
  gap: theme.space[8],
  '& > :nth-child(2)': { flex: 1, minWidth: 0 },
  '& input': {
    height: theme.size.roundField,
    borderRadius: theme.corner.full,
    textAlign: 'center',
  },
});

/** An amount with a button to take some off and one to add some, for a budget. */
export function StepperField({
  label,
  value,
  step,
  onChange,
  end,
}: StepperFieldProps) {
  const { t } = useTranslation();
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId}>
      <span id={labelId} className={labelClass}>
        {label}
      </span>
      <div className={boxClass}>
        <IconButton
          icon="minus"
          label={t('Less')}
          size="field"
          hasTooltip={false}
          onPress={() => onChange(value - step)}
        />
        <AmountField
          label={label}
          isLabelHidden
          value={value}
          onChange={() => undefined}
          onCommit={amount => onChange(amount ?? 0)}
        />
        <IconButton
          icon="plus"
          label={t('More')}
          size="field"
          hasTooltip={false}
          onPress={() => onChange(value + step)}
        />
        {end}
      </div>
    </div>
  );
}
