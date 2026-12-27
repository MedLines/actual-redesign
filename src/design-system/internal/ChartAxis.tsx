import { css } from '@emotion/css';

import { Text } from '../primitives/Text';
import { theme } from '../theme';

import { columnGap, columnGapStyle } from './columnGap';
import { onlyWhereItFits } from './fitsWords';

type ChartAxisProps = {
  labels: readonly { id: string; axisLabel?: string; isCurrent?: boolean }[];
  /** Room at the side that the chart keeps for its scale. */
  start?: string;
  /** The columns above it stand apart, so the names do too. */
  hasGaps?: boolean;
};

const { color, space, text } = theme;
const axisClass = css({
  containerType: 'inline-size',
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
const gapClass = css(columnGap);
// A few names reach past their columns, but not past the edges of the chart.
const someClass = css({
  '& > :first-child': { justifyContent: 'flex-start' },
  '& > :last-child': { justifyContent: 'flex-end' },
});
const currentClass = css({ '&&': { color: color.ink } });

/**
 * Which names give way in a narrow chart, by the place of their column. Now
 * stays, or the last one without it. Counted from there every second name goes
 * first, and then every second one of the rest.
 */
function classesOf(labels: ChartAxisProps['labels']): Map<number, string> {
  const places = [...labels.keys()].filter(place => labels[place]?.axisLabel);
  const current = places.findIndex(place => labels[place]?.isCurrent);
  const anchor = current === -1 ? places.length - 1 : current;
  /** The letters of a name at one side of its middle. At the edge of the chart all of them. */
  const lettersBeside = (place: number) => {
    const letters = labels[place]?.axisLabel?.length ?? 0;
    const isAtEdge = place === 0 || place === labels.length - 1;
    return isAtEdge ? letters : letters / 2;
  };
  return new Map(
    places.flatMap((place, index) => {
      const steps = Math.abs(index - anchor);
      const reach = steps % 2 === 1 ? 1 : 2;
      if (steps % 4 === 0) return [];
      const next = places[index + (index < anchor ? reach : -reach)] ?? place;
      const letters = lettersBeside(place) + lettersBeside(next);
      const share = Math.abs(next - place) / labels.length;
      return [[place, onlyWhereItFits(letters / share)] as const];
    }),
  );
}

/** The names below a chart. Screen readers get them with the values. */
export function ChartAxis({ labels, start, hasGaps = false }: ChartAxisProps) {
  const isEvery = labels.every(({ axisLabel }) => axisLabel);
  const classes = isEvery ? null : classesOf(labels);
  return (
    <div
      className={`${axisClass} ${isEvery ? '' : someClass} ${hasGaps ? gapClass : ''}`}
      style={{ paddingLeft: start, ...columnGapStyle(labels.length) }}
      aria-hidden
    >
      {labels.map(({ id, axisLabel, isCurrent }, index) => {
        // Under every column there is no room beside a long name. A letter or a month says nothing when it is cut.
        const isShort = (axisLabel?.length ?? 0) <= 3;
        const name = (
          <Text
            size="small"
            weight={isCurrent ? 'medium' : 'regular'}
            wrap={isEvery && !isShort ? 'truncate' : 'none'}
          >
            {axisLabel}
          </Text>
        );
        return (
          <span key={id} className={isCurrent ? currentClass : undefined}>
            {classes?.has(index) ? (
              <span className={classes.get(index)}>{name}</span>
            ) : (
              name
            )}
          </span>
        );
      })}
    </div>
  );
}
