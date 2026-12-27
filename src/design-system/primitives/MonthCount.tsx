import {
  SelectionIndicator,
  ToggleButton,
  ToggleButtonGroup,
} from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import {
  segmentClass,
  segmentedTrackClass,
  segmentPillClass,
} from '../internal/segmentedStyles';
import { theme } from '../theme';

type MonthCountProps = {
  value: 1 | 2 | 3;
  /** How many the window has room for. */
  most?: 2 | 3;
  onChange: (count: 1 | 2 | 3) => void;
};

const narrowClass = css({
  minWidth: '35px',
  padding: `0 ${theme.space[8]}`,
});
const barsClass = css({
  position: 'relative',
  display: 'flex',
  gap: theme.space[2],
  '& > span': {
    width: '5px',
    height: '14px',
    borderRadius: theme.corner.tick,
    background: 'currentColor',
  },
});
const counts = [1, 2, 3] as const;

/** How many months stand beside each other. */
export function MonthCount({ value, most = 3, onChange }: MonthCountProps) {
  const { t } = useTranslation();
  return (
    <ToggleButtonGroup
      className={segmentedTrackClass('page')}
      aria-label={t('Months to show')}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[value]}
      onSelectionChange={keys => {
        const next = counts.find(count => keys.has(count));
        if (next) onChange(next);
      }}
    >
      {counts.slice(0, most).map(count => (
        <ToggleButton
          key={count}
          id={count}
          className={`${segmentClass} ${narrowClass}`}
          aria-label={t('{{count}} months', {
            count,
            defaultValue_one: '{{count}} month',
          })}
        >
          <SelectionIndicator className={segmentPillClass} />
          <span className={barsClass}>
            {counts.slice(0, count).map(bar => (
              <span key={bar} />
            ))}
          </span>
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
