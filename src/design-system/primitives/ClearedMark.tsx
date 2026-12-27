import { useRef } from 'react';
import { Button } from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { touchTarget } from '../internal/styles';
import { motion, usePop } from '../motion';
import { theme } from '../theme';

import { Icon } from './Icon';

const { color, corner } = theme;

type ClearedMarkProps = {
  /** `locked` is reconciled: checked against the bank and closed. */
  state: 'uncleared' | 'cleared' | 'locked';
  /** Without it the mark only shows the state. */
  onPress?: () => void;
};

const looks = {
  uncleared: css({ boxShadow: `inset 0 0 0 1.5px ${color.inkFaint}` }),
  cleared: css({ background: color.cleared, color: color.onFill }),
  locked: css({ background: color.track, color: color.inkDim }),
};
const markClass = css({
  ...touchTarget('-6px -10px'),
  display: 'inline-grid',
  flex: 'none',
  placeItems: 'center',
  width: '24px',
  height: '24px',
  borderRadius: corner.full,
  ...motion.press,
  '&[data-pressed]': { transform: 'scale(0.92)' },
});

const pictureClass = css({ display: 'grid' });

/** Whether the bank has confirmed a transaction. A press changes it. */
export function ClearedMark({ state, onPress }: ClearedMarkProps) {
  const { t } = useTranslation();
  const labels = {
    uncleared: t('Not cleared'),
    cleared: t('Cleared'),
    locked: t('Reconciled'),
  };
  const pictureRef = useRef<HTMLSpanElement>(null);
  usePop(pictureRef, state);
  const className = `${markClass} ${looks[state]}`;
  const picture = state !== 'uncleared' && (
    <span ref={pictureRef} className={pictureClass}>
      <Icon name={state === 'locked' ? 'lock' : 'check'} size={14} />
    </span>
  );
  if (!onPress) {
    return (
      <span className={className} role="img" aria-label={labels[state]}>
        {picture}
      </span>
    );
  }
  return (
    <Button
      className={className}
      aria-label={labels[state]}
      aria-pressed={state !== 'uncleared'}
      onPress={onPress}
    >
      {picture}
    </Button>
  );
}
