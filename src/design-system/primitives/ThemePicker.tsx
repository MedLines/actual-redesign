import { Radio, RadioGroup } from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { media, theme, type ThemeName } from '../theme';

const { color, corner, space } = theme;

export type ThemeChoice = ThemeName | 'auto';

type ThemePickerProps = {
  value: ThemeChoice;
  onChange: (value: ThemeChoice) => void;
};

const pictures = {
  auto: `linear-gradient(115deg, ${color.pictureLight} 50%, ${color.pictureDark} 50.3%)`,
  light: color.pictureLight,
  dark: color.pictureDark,
  midnight: color.pictureMidnight,
};
const bars = [
  { hue: 'leaf', width: '82%' },
  { hue: 'sky', width: '56%' },
  { hue: 'amber', width: '70%' },
] as const;

const gridClass = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: space[12],
  padding: `${space[16]} ${space[20]}`,
  [media.phone]: {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    padding: space[16],
  },
});
const choiceClass = css({
  display: 'grid',
  gap: space[8],
  fontWeight: theme.weight.medium,
  textAlign: 'center',
  cursor: 'pointer',
});
const pictureClass = css({
  display: 'grid',
  alignContent: 'center',
  gap: space[8],
  height: '80px',
  padding: `0 ${space[16]}`,
  borderRadius: corner.notice,
  boxShadow: `0 0 0 1px ${color.line}`,
  '[data-selected] > &': {
    boxShadow: `0 0 0 2px ${color.card}, 0 0 0 4px ${color.ink}`,
  },
  '[data-focus-visible] > &': {
    outline: `2px solid ${color.focus}`,
    outlineOffset: space[4],
  },
});
const barClass = css({
  height: '9px',
  borderRadius: corner.bar,
  background: `linear-gradient(to right, ${theme.hue.light}, ${theme.hue.base})`,
});

/** Picks how the whole app looks, with a small picture of each theme. */
export function ThemePicker({ value, onChange }: ThemePickerProps) {
  const { t } = useTranslation();
  const labels = {
    auto: t('Automatic'),
    light: t('Light'),
    dark: t('Dark'),
    midnight: t('Midnight'),
  };
  return (
    <RadioGroup
      className={gridClass}
      aria-label={t('Theme')}
      value={value}
      onChange={next => onChange(next as ThemeChoice)}
    >
      {(['auto', 'light', 'dark', 'midnight'] as const).map(choice => (
        <Radio key={choice} value={choice} className={choiceClass}>
          <span
            className={pictureClass}
            style={{ background: pictures[choice] }}
          >
            {bars.map(bar => (
              <span
                key={bar.hue}
                className={barClass}
                data-hue={bar.hue}
                style={{ width: bar.width }}
              />
            ))}
          </span>
          {labels[choice]}
        </Radio>
      ))}
    </RadioGroup>
  );
}
