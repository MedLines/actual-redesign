import type { UpcomingLength } from '@/data';

export const lengthUnits = ['day', 'week', 'month', 'year'] as const;
export type LengthUnit = (typeof lengthUnits)[number];

export const lengthPresets = [
  '1',
  '7',
  '14',
  'oneMonth',
  'currentMonth',
] as const satisfies readonly UpcomingLength[];
export type LengthPreset = (typeof lengthPresets)[number];

export type CustomLength = { count: number | null; unit: LengthUnit };

export function presetOf(length: string): LengthPreset | null {
  return lengthPresets.find(preset => preset === length) ?? null;
}

/** `3-week` as its parts. A number alone counts days. */
export function readCustomLength(length: string): CustomLength {
  const [count, unitName] = length.split('-');
  return {
    count: Number(count) || 1,
    unit: lengthUnits.find(unit => unit === unitName) ?? 'day',
  };
}

export function writeCustomLength({
  count,
  unit,
}: CustomLength): UpcomingLength {
  return `${count ?? 1}-${unit}`;
}
