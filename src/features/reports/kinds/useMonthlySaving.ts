import { type CrossoverMeta, useCrossover } from '@/data';

/** Every account, over the whole history. */
const everything: CrossoverMeta = {};
const MOST_MONTHS = 12;

/**
 * What the accounts grew by in the middle month of the last twelve, so that an
 * account that was opened with money in it does not count as saving. `undefined`
 * while it loads, zero when there is nothing to go by.
 */
export function useMonthlySaving(): number | undefined {
  const { data: report } = useCrossover(everything);
  if (!report) return undefined;
  const balances = report.points
    .filter(({ isProjection }) => !isProjection)
    .map(({ savings }) => savings)
    .slice(-MOST_MONTHS - 1);
  const changes = balances
    .slice(1)
    .map((balance, index) => balance - (balances[index] ?? 0))
    .toSorted((a, b) => a - b);
  const middle = Math.floor(changes.length / 2);
  const upper = changes[middle] ?? 0;
  const lower = changes.length % 2 === 0 ? (changes[middle - 1] ?? 0) : upper;
  return Math.max(0, Math.round((lower + upper) / 2));
}
