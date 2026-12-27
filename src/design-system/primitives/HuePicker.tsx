import { Radio, RadioGroup } from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { hues, media, theme, type Hue } from '../theme';

const { color, corner, space } = theme;

type HuePickerProps = {
  label: string;
  value: Hue;
  onChange: (hue: Hue) => void;
};

const groupClass = css({ display: 'flex', flexWrap: 'wrap', gap: space[12] });
const swatchClass = css({
  width: '28px',
  height: '28px',
  borderRadius: corner.full,
  background: theme.hue.base,
  cursor: 'pointer',
  '&[data-selected]': {
    boxShadow: `0 0 0 2px ${color.card}, 0 0 0 4px ${color.ink}`,
  },
  '&[data-focus-visible]': {
    outline: `2px solid ${color.focus}`,
    outlineOffset: '6px',
  },
  [media.phone]: { width: '36px', height: '36px' },
});

/** Picks one of the eight data colours, for a tag. */
export function HuePicker({ label, value, onChange }: HuePickerProps) {
  const { t } = useTranslation();
  const names: Record<Hue, string> = {
    leaf: t('Green'),
    sky: t('Blue'),
    amber: t('Orange'),
    plum: t('Purple'),
    sea: t('Turquoise'),
    pink: t('Pink'),
    red: t('Red'),
    gray: t('Gray'),
  };
  return (
    <RadioGroup
      className={groupClass}
      aria-label={label}
      orientation="horizontal"
      value={value}
      onChange={next => onChange(next as Hue)}
    >
      {hues.map(hue => (
        <Radio
          key={hue}
          value={hue}
          className={swatchClass}
          aria-label={names[hue]}
          data-hue={hue}
        />
      ))}
    </RadioGroup>
  );
}
