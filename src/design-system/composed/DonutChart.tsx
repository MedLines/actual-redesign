import type { KeyboardEvent } from 'react';

import { css } from '@emotion/css';

import { shadeColor, type HueShade } from '../internal/hueShade';
import { useChartTip } from '../internal/useChartTip';
import { Amount } from '../primitives/Amount';
import { useFormat } from '../primitives/FormatProvider';
import { Text } from '../primitives/Text';
import { theme, type Hue } from '../theme';

type DonutPart = {
  id: string;
  label: string;
  /** Whole cents, above zero. */
  value: number;
};
type DonutChartProps = {
  label: string;
  /** What the middle says above the total. */
  totalLabel: string;
  /** The parts, the largest first. Put what is small together before it gets here. */
  parts: readonly (DonutPart & {
    hue: Hue;
    /** To tell it from others of the same hue. Give the `ChartLegend` the same one. */
    shade?: HueShade;
    /** What it is made of, in a thin ring around it: the categories of a group. */
    parts?: readonly DonutPart[];
  })[];
  /** Writes the amounts around the ring, for parts of 5% and more. */
  areValuesShown?: boolean;
  /** Opens the list behind a part. */
  onSelect?: (id: string) => void;
};

const figureClass = css({
  position: 'relative',
  width: '220px',
  maxWidth: '100%',
  marginInline: 'auto',
});
const svgClass = css({ display: 'block', transform: 'rotate(-90deg)' });
const partClass = css({
  fill: 'none',
  strokeWidth: 26,
  '&:hover, &:focus-visible': { filter: 'brightness(0.9)' },
  '&[role="button"]': { cursor: 'pointer', outline: 'none' },
  '&:focus-visible': { strokeWidth: 30 },
});
const outerClass = css({
  '&&': { strokeWidth: 10 },
});
const withValuesClass = css({ marginBlock: theme.space[28] });
const valueClass = css({
  position: 'absolute',
  color: theme.color.ink,
  fontSize: theme.text.small,
  fontWeight: theme.weight.medium,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: theme.space[16],
  transform: 'translate(-50%, -50%)',
  pointerEvents: 'none',
});
const middleClass = css({
  position: 'absolute',
  inset: 0,
  display: 'grid',
  alignContent: 'center',
  justifyItems: 'center',
  pointerEvents: 'none',
});
const gap = 2;

/** The parts of one total in a ring, for up to about six parts. To compare parts, a `BarList` reads better. */
export function DonutChart({
  label,
  totalLabel,
  parts,
  areValuesShown = false,
  onSelect,
}: DonutChartProps) {
  const { formatAmount } = useFormat();
  const { tipFor, tip } = useChartTip();
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const hasOuterRing = parts.some(part => part.parts);

  const drawRing = (
    ring: readonly (DonutPart & { hue: Hue; shade?: HueShade })[],
    radius: number,
    isOuter = false,
  ) => {
    const around = 2 * Math.PI * radius;
    let start = 0;
    return ring.map(part => {
      const length = (part.value / (total || 1)) * around;
      const offset = start;
      start += length;
      const words = `${part.label}: ${formatAmount(part.value)}`;
      const select = () => onSelect?.(part.id);
      return (
        <circle
          key={`${isOuter}-${part.id}`}
          className={`${partClass} ${isOuter ? outerClass : ''}`}
          data-hue={part.hue}
          cx={110}
          cy={110}
          r={radius}
          stroke={isOuter ? theme.hue.pale : shadeColor(part.shade)}
          strokeDasharray={`${Math.max(0.5, length - gap)} ${around}`}
          strokeDashoffset={-offset}
          {...tipFor(words)}
          {...(onSelect && {
            role: 'button',
            tabIndex: 0,
            'aria-label': words,
            onClick: select,
            onKeyDown: (event: KeyboardEvent) => {
              if (event.key !== 'Enter' && event.key !== ' ') return;
              event.preventDefault();
              select();
            },
          })}
        />
      );
    });
  };
  return (
    <figure
      role="group"
      aria-label={label}
      className={`${figureClass} ${areValuesShown ? withValuesClass : ''}`}
    >
      <svg viewBox="0 0 220 220" className={svgClass} aria-hidden={!onSelect}>
        {drawRing(parts, hasOuterRing ? 78 : 90)}
        {hasOuterRing &&
          drawRing(
            parts.flatMap(part =>
              (part.parts ?? [part]).map(inner => ({
                ...inner,
                hue: part.hue,
              })),
            ),
            99,
            true,
          )}
      </svg>
      {areValuesShown &&
        parts.map((part, index) => {
          if (part.value / (total || 1) < 0.05) return null;
          const before = parts
            .slice(0, index)
            .reduce((sum, earlier) => sum + earlier.value, 0);
          const angle = ((before + part.value / 2) / total) * 2 * Math.PI;
          // Farther out at the sides, where the words lie across.
          return (
            <span
              key={part.id}
              className={valueClass}
              style={{
                left: `${50 + 62 * Math.sin(angle)}%`,
                top: `${50 - 54 * Math.cos(angle)}%`,
              }}
              aria-hidden
            >
              {formatAmount(part.value, { fraction: 'hide' })}
            </span>
          );
        })}
      <div className={middleClass}>
        <Text size="small" tone="dim">
          {totalLabel}
        </Text>
        <Amount value={total} size="title" fraction="hide" />
      </div>
      {tip}
    </figure>
  );
}
