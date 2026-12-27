import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { PlainButton } from '../primitives/PlainButton';

type ChartSlotProps = {
  /** What stands here, in words. */
  label: string;
  tip: Record<string, unknown>;
  onPress?: () => void;
  children: ReactNode;
};

const slotClass = css({
  position: 'relative',
  display: 'block',
  flex: '1 1 0',
  minWidth: 0,
  height: '100%',
  '& > button': { width: '100%', height: '100%', borderRadius: 0 },
});
const insideClass = css({
  position: 'relative',
  display: 'block',
  width: '100%',
  height: '100%',
});

/** The place of one value in a chart: it takes the pointer over its whole height, and is a button when there is more to see. */
export function ChartSlot({ label, tip, onPress, children }: ChartSlotProps) {
  return (
    <span className={slotClass} data-slot {...tip}>
      {onPress ? (
        <PlainButton label={label} isFullWidth onPress={onPress}>
          <span className={insideClass}>{children}</span>
        </PlainButton>
      ) : (
        <span className={insideClass}>{children}</span>
      )}
    </span>
  );
}
