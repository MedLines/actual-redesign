import { css } from '@emotion/css';

import { Amount } from '../primitives/Amount';
import { PlainButton } from '../primitives/PlainButton';
import { Text } from '../primitives/Text';
import { theme, type Hue } from '../theme';

import { BarRow } from './BarRow';
import { ChartMark } from './ChartMark';
import { ThinBar, thinColor } from './ThinBar';
import { useChartTip } from './useChartTip';

const { color, corner, hue, space, text } = theme;

export type ComparedLegend = {
  /** The coloured bars, `December`. */
  value: string;
  /** The thin grey ones, `Nov 1 to 26`. */
  marker: string;
  /** Over what stands at the end, `Change`. */
  end?: string;
};

type ComparedBar = {
  id: string;
  label: string;
  hue: Hue;
  value: number;
  marker?: number;
  end?: string;
  tip?: string;
};
type ComparedBarsProps = {
  label: string;
  items: readonly ComparedBar[];
  highest: number;
  legend?: ComparedLegend;
  onSelect?: (id: string) => void;
};

const chartClass = css({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  minHeight: 0,
  marginTop: space[16],
  fontSize: text.small,
});
const legendClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[16],
  height: space[24],
  color: color.inkDim,
  '& > :last-child:nth-child(3)': { marginLeft: 'auto' },
});
const keyClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[8],
  '&::before': {
    content: '""',
    width: space[12],
    height: '8px',
    borderRadius: corner.bar,
    background: hue.base,
  },
});
const thinKeyClass = css({
  '&&::before': { height: '4px', background: thinColor },
});
const listClass = css({
  display: 'grid',
  flex: 1,
  gridTemplateColumns: '88px minmax(0, 1fr) auto auto',
  gridAutoRows: 'minmax(28px, 1fr)',
  columnGap: space[12],
});
const barsClass = css({ display: 'grid', gap: space[2] });
const barClass = css({ height: '10px', '& > *': { height: '100%' } });

/** Two values for each name in little room: a bar, and a thin grey one under it. */
export function ComparedBars({
  label,
  items,
  highest,
  legend,
  onSelect,
}: ComparedBarsProps) {
  const { tipFor, tip } = useChartTip();
  return (
    <div className={chartClass}>
      {legend && (
        <div className={legendClass} data-hue={items[0]?.hue}>
          <span className={keyClass}>{legend.value}</span>
          <span className={`${keyClass} ${thinKeyClass}`}>{legend.marker}</span>
          {legend.end !== undefined && <span>{legend.end}</span>}
        </div>
      )}
      <ul aria-label={label} className={listClass}>
        {items.map((item, index) => {
          const name = (
            <Text tone="mid" size="small" wrap="truncate">
              {item.label}
            </Text>
          );
          return (
            <BarRow
              key={item.id}
              place={index}
              look="compared"
              {...(item.tip === undefined ? {} : tipFor(item.tip))}
            >
              {onSelect ? (
                <PlainButton onPress={() => onSelect(item.id)}>
                  {name}
                </PlainButton>
              ) : (
                name
              )}
              <span className={barsClass}>
                <span className={barClass}>
                  <ChartMark
                    hue={item.hue}
                    length={Math.abs(item.value) / highest}
                    direction="along"
                  />
                </span>
                {item.marker !== undefined && (
                  <ThinBar length={item.marker / highest} />
                )}
              </span>
              <Amount value={item.value} size="small" fraction="hide" />
              {item.end !== undefined && (
                <Text size="small" tone="dim">
                  {item.end}
                </Text>
              )}
            </BarRow>
          );
        })}
      </ul>
      {tip}
    </div>
  );
}
