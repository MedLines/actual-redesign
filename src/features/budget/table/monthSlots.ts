import { useState } from 'react';

/** The place of each month in the table, by the month. */
export type MonthSlots = Readonly<Record<string, number>>;

/**
 * A month that still shows keeps its place, so its columns can move. When none
 * of them does, the new ones take over the places, and only the numbers change.
 */
export function nextSlots(
  slots: MonthSlots,
  months: readonly string[],
): MonthSlots {
  const taken = Object.values(slots);
  const free = Math.max(-1, ...taken) + 1;
  const hasShared = months.some(month => month in slots);
  return Object.fromEntries(
    months.map((month, index) => [
      month,
      (hasShared ? slots[month] : taken[index]) ?? free + index,
    ]),
  );
}

export function useMonthSlots(months: readonly string[]): MonthSlots {
  const [slots, setSlots] = useState(() => nextSlots({}, months));
  const isSame =
    Object.keys(slots).length === months.length &&
    months.every(month => month in slots);
  if (isSame) return slots;
  const next = nextSlots(slots, months);
  setSlots(next);
  return next;
}
