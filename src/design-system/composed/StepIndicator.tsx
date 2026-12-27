import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { theme } from '../theme';

const { color, corner, space } = theme;

type StepIndicatorProps = {
  /** Which step shows now. 1 is the first. */
  current: number;
  total: number;
};

const indicatorClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[4],
});
const dotClass = css({
  width: '8px',
  height: '8px',
  borderRadius: corner.full,
  background: color.line,
});
const doneClass = css({ background: color.inkFaint });
const currentClass = css({ width: '24px', background: color.ink });

/** How far a tour is, in dots. */
export function StepIndicator({ current, total }: StepIndicatorProps) {
  const { t } = useTranslation();
  return (
    <div
      role="img"
      aria-label={t('Step {{current}} of {{total}}', { current, total })}
      className={indicatorClass}
    >
      {Array.from({ length: total }, (_, index) => {
        const step = index + 1;
        const look =
          step === current ? currentClass : step < current ? doneClass : '';
        return <span key={step} className={`${dotClass} ${look}`} />;
      })}
    </div>
  );
}
