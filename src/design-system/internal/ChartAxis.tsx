import { css } from '@emotion/css';

import { theme } from '../theme';

type ChartAxisProps = {
  labels: readonly { id: string; axisLabel?: string; isCurrent?: boolean }[];
  /** Room at the side that the chart keeps for its scale. */
  start?: string;
};

const { color, space, text, weight } = theme;
const axisClass = css({
  display: 'flex',
  height: space[24],
  color: color.inkSoft,
  fontSize: text.small,
  '& > span': {
    display: 'flex',
    flex: '1 1 0',
    justifyContent: 'center',
    minWidth: 0,
    paddingTop: space[4],
    whiteSpace: 'nowrap',
  },
});
const currentClass = css({ color: color.ink, fontWeight: weight.medium });

/** The names below a chart. Screen readers get them with the values. */
export function ChartAxis({ labels, start }: ChartAxisProps) {
  return (
    <div className={axisClass} style={{ paddingLeft: start }} aria-hidden>
      {labels.map(({ id, axisLabel, isCurrent }) => (
        <span key={id} className={isCurrent ? currentClass : undefined}>
          {axisLabel}
        </span>
      ))}
    </div>
  );
}
