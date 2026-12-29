import { css } from '@emotion/css';

import { shadeColor, type HueShade } from '../internal/hueShade';
import { Amount } from '../primitives/Amount';
import { theme, type Hue } from '../theme';

const { color, corner, hue, space, text, weight } = theme;

type ChartLegendProps = {
  items: readonly {
    id: string;
    label: string;
    hue: Hue;
    /** The one its part of the chart has. */
    shade?: HueShade;
    /** Whole cents. */
    value?: number;
    /** Drawn as the chart draws it: paler, as the dark line, or as the round pictures of a calendar. `due` and `back` are the kinds of a `ColumnChart`. */
    look?: 'solid' | 'expected' | 'line' | 'dot' | 'ring' | 'due' | 'back';
    /** Named only where the size container around the legend is narrower than this, in pixels. */
    onlyBelow?: number;
  }[];
  /** `line` stands under a chart, `list` beside or below it with the amounts at the end. */
  layout?: 'line' | 'list';
};

const lineClass = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: `${space[4]} ${space[16]}`,
  marginTop: space[8],
  color: color.inkDim,
  fontSize: text.small,
});
const listClass = css({
  display: 'grid',
  gap: space[4],
  minWidth: 0,
  // Everything after the name stands at the end.
  '& > li > :nth-child(2)': { flex: 1 },
});
const itemClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[8],
  minWidth: 0,
  minHeight: '18px',
});
const nameClass = css({
  minWidth: 0,
  overflow: 'hidden',
  fontWeight: weight.medium,
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});
const dotClass = css({
  flex: 'none',
  width: '10px',
  height: '10px',
  borderRadius: corner.bar,
});
const dots = {
  solid: css({ background: hue.base }),
  expected: css({ background: hue.pale }),
  line: css({ height: '2px', background: color.ink }),
  dot: css({ borderRadius: corner.full, background: hue.base }),
  due: css({
    background: `repeating-linear-gradient(to top in srgb, color-mix(in srgb, ${color.ink} 45%, ${color.card}) 0 1.5px, transparent 1.5px 4px)`,
  }),
  back: css({ boxShadow: `inset 0 0 0 1.3px ${hue.base}` }),
  ring: css({
    border: `1.5px solid ${hue.base}`,
    borderRadius: corner.full,
  }),
};

const hiddenFrom = (width: number) =>
  css({ [`@container (min-width: ${width}px)`]: { display: 'none' } });

/** What the colours of a chart mean. */
export function ChartLegend({ items, layout = 'line' }: ChartLegendProps) {
  // Without a name in it, the list leaves no gap either.
  const widest = Math.max(...items.map(item => item.onlyBelow ?? Infinity));
  return (
    <ul
      className={`${layout === 'line' ? lineClass : listClass} ${Number.isFinite(widest) ? hiddenFrom(widest) : ''}`}
    >
      {items.map(item => (
        <li
          key={item.id}
          className={`${itemClass} ${item.onlyBelow === undefined ? '' : hiddenFrom(item.onlyBelow)}`}
        >
          <span
            className={`${dotClass} ${dots[item.look ?? 'solid']}`}
            data-hue={item.hue}
            style={
              item.shade ? { background: shadeColor(item.shade) } : undefined
            }
          />
          <span className={nameClass}>{item.label}</span>
          {item.value !== undefined && (
            <Amount
              value={item.value}
              size={layout === 'line' ? 'small' : 'body'}
              fraction="hide"
            />
          )}
        </li>
      ))}
    </ul>
  );
}
