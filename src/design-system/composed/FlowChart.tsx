import { css } from '@emotion/css';

import { fillClassFor, plotHeights } from '../internal/chartHeight';
import { ChartHit } from '../internal/ChartHit';
import { onlyWhereItFits, onlyWhereWordsDoNotFit } from '../internal/fitsWords';
import { truncate } from '../internal/styles';
import { useChartTip } from '../internal/useChartTip';
import { Amount } from '../primitives/Amount';
import { useFormat } from '../primitives/FormatProvider';
import { Icon, type IconName } from '../primitives/Icon';
import { Text } from '../primitives/Text';
import { media, theme, type Hue } from '../theme';

import { ChartLegend } from './ChartLegend';

const { color, corner, hue, space, text } = theme;

type FlowPart = {
  id: string;
  label: string;
  /** Whole cents, above zero. */
  value: number;
  icon?: IconName;
};
export type FlowGroup = FlowPart & { hue: Hue; parts?: readonly FlowPart[] };

type FlowChartProps = {
  label: string;
  /** What came in, over the whole width. */
  source: { label: string; value: number };
  /** Where it went, the largest first. What is left over is a group too. */
  groups: readonly FlowGroup[];
  height?: 'medium' | 'page' | 'fill';
  /** Says after each amount how much of the total it is. */
  isShareShown?: boolean;
  /** Opens the list behind a group or a part. */
  onSelect?: (id: string) => void;
};

const mix = (share: string, amount: number) =>
  `color-mix(in srgb, ${share} ${amount}%, ${color.card})`;
const chartClass = css({
  display: 'grid',
  gap: space[4],
  paddingTop: space[8],
});
const tallClass = css({
  gridTemplateRows: '44px minmax(60px, 1fr) minmax(56px, 1fr)',
  '--block-height': 'auto',
  [media.phone]: { gridTemplateRows: '44px minmax(60px, 1fr)' },
});
// On a card what came in grows with the rest.
const sharedClass = css({
  '&&': {
    gridTemplateRows: 'minmax(44px, 0.8fr) minmax(56px, 1fr) minmax(50px, 1fr)',
    [media.phone]: {
      gridTemplateRows: 'minmax(44px, 0.8fr) minmax(56px, 1fr)',
    },
  },
});
const rowClass = css({ display: 'flex', gap: space[4], minWidth: 0 });
const partsClass = css({
  display: 'flex',
  gap: space[4],
  minWidth: 0,
  [media.phone]: { display: 'none' },
});
const blockClass = css({
  position: 'relative',
  containerType: 'inline-size',
  display: 'grid',
  alignContent: 'center',
  minWidth: '3px',
  height: 'var(--block-height, 60px)',
  overflow: 'hidden',
  borderRadius: corner.block,
  background: `linear-gradient(to right, ${mix(hue.base, 42)}, ${mix(hue.light, 34)})`,
  color: color.inkMid,
  fontSize: text.small,
  lineHeight: space[16],
  whiteSpace: 'nowrap',
  '&:hover': { filter: 'brightness(0.97)' },
});
const partClass = css({
  height: 'var(--block-height, 56px)',
  borderRadius: corner.small,
  background: `linear-gradient(to right, ${mix(hue.light, 46)}, ${mix(hue.light, 18)})`,
});
const sourceClass = css({ height: 'var(--block-height, 44px)' });
/** A block no wider than this has no words. The legend names its group. */
const narrowest = 62;
const blockGap = 4;
const legendClass = css({ containerType: 'inline-size' });
const wordsClass = css({
  display: 'grid',
  paddingLeft: space[12],
  '& > *': truncate,
  '& > :last-child': { color: color.ink, lineHeight: space[20] },
  [`@container (max-width: ${narrowest}px)`]: { display: 'none' },
});
const sourceWordsClass = css({
  gridAutoFlow: 'column',
  justifyContent: 'start',
  alignItems: 'baseline',
  gap: space[8],
});
const iconClass = css({ justifySelf: 'center', color: hue.text });
const wordsInset = 16;

/** Where the money of a month went: what came in, the groups below it, and their categories below those. */
export function FlowChart({
  label,
  source,
  groups,
  height = 'medium',
  isShareShown = false,
  onSelect,
}: FlowChartProps) {
  const { formatAmount } = useFormat();
  const { tipFor, tip } = useChartTip();
  const total = groups.reduce((sum, group) => sum + group.value, 0) || 1;
  const named = groups.map(group => {
    const share = group.value / total;
    const gaps = blockGap * (groups.length - 1);
    return {
      ...group,
      onlyBelow: share < 0.12 ? undefined : Math.ceil(narrowest / share) + gaps,
    };
  });
  const shareOf = (part: FlowPart) =>
    `${Math.round((part.value / total) * 100)}%`;
  const tipOf = (part: FlowPart) =>
    `${part.label}: ${formatAmount(part.value)}, ${shareOf(part)}`;
  const lettersOf = (part: FlowPart) =>
    Math.max(
      part.label.length,
      formatAmount(part.value, { fraction: 'hide' }).length +
        (isShareShown ? 4 : 0),
    );
  const words = (part: FlowPart) => (
    <>
      <span
        className={`${wordsClass} ${part.icon ? onlyWhereItFits(lettersOf(part), wordsInset) : ''}`}
      >
        <span>{part.label}</span>
        <span>
          <Amount value={part.value} fraction="hide" />
          {isShareShown && (
            <Text size="small" tone="dim">
              {` ${shareOf(part)}`}
            </Text>
          )}
        </span>
      </span>
      {onSelect && (
        <ChartHit label={tipOf(part)} onPress={() => onSelect(part.id)} />
      )}
    </>
  );
  return (
    <figure role="group" aria-label={label} className={fillClassFor(height)}>
      <div
        className={`${chartClass} ${height === 'medium' ? '' : tallClass} ${height === 'fill' ? sharedClass : ''}`}
        style={{ height: height === 'page' ? plotHeights.page : undefined }}
      >
        <div className={`${blockClass} ${sourceClass}`} data-hue="gray">
          <span className={`${wordsClass} ${sourceWordsClass}`}>
            <span>{source.label}</span>
            <Amount value={source.value} fraction="hide" />
          </span>
        </div>
        <div className={rowClass}>
          {groups.map(group => (
            <div
              key={group.id}
              className={blockClass}
              data-hue={group.hue}
              style={{ flex: `${group.value} 1 0` }}
              {...tipFor(tipOf(group))}
            >
              {words(group)}
            </div>
          ))}
        </div>
        <div className={rowClass}>
          {groups.map(group => (
            <div
              key={group.id}
              className={partsClass}
              data-hue={group.hue}
              style={{ flex: `${group.value} 1 0` }}
            >
              {group.parts?.map(part => (
                <div
                  key={part.id}
                  className={`${blockClass} ${partClass}`}
                  style={{ flex: `${part.value} 1 0` }}
                  {...tipFor(tipOf(part))}
                >
                  {words(part)}
                  {part.icon && (
                    <span
                      className={`${iconClass} ${onlyWhereWordsDoNotFit(lettersOf(part), wordsInset)}`}
                    >
                      <Icon name={part.icon} size={16} />
                    </span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className={legendClass}>
        <ChartLegend items={named} />
      </div>
      {tip}
    </figure>
  );
}
