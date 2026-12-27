import type { CSSProperties } from 'react';

import { css } from '@emotion/css';

import { PlainButton } from '../primitives/PlainButton';

type ChartHitProps = {
  label: string;
  /** Where it lies. Over the whole block it stands in without one. */
  position?: CSSProperties;
  onPress: () => void;
};

const hitClass = css({
  position: 'absolute',
  inset: 0,
  '& > button': { width: '100%', height: '100%' },
});

/** An invisible button over a part of a chart. */
export function ChartHit({ label, position, onPress }: ChartHitProps) {
  return (
    <span className={hitClass} style={position}>
      <PlainButton label={label} isFullWidth onPress={onPress}>
        {null}
      </PlainButton>
    </span>
  );
}
