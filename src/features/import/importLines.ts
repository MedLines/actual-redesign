import type { ImportCandidate, ImportOutcome } from '@/data';

/** What a line does when the file is imported. */
export type LineChoice = 'add' | 'update' | 'skip';

export type LineGroup =
  | 'new'
  /** In the account already, and the file knows something more about it. */
  | 'richer'
  | 'known';

export type ImportLine = {
  /** Its number in the file, from 0. */
  row: number;
  candidate: ImportCandidate;
  outcome: ImportOutcome;
  group: LineGroup;
  choice: LineChoice;
};

/** The fields that a person sees change. The bank's own id and name stay out of sight. */
const visibleFields = [
  'payee',
  'category',
  'notes',
  'cleared',
  'date',
] as const;

function groupOf(outcome: ImportOutcome): LineGroup {
  if (outcome.status === 'new') return 'new';
  if (outcome.status !== 'updates') return 'known';
  return visibleFields.some(field => field in outcome.changes)
    ? 'richer'
    : 'known';
}

const usualChoice: Record<LineGroup, LineChoice> = {
  new: 'add',
  richer: 'update',
  known: 'skip',
};

type BuildLinesOptions = {
  candidates: readonly ImportCandidate[];
  rows: readonly number[];
  outcomes: readonly ImportOutcome[];
  choices: ReadonlyMap<number, LineChoice>;
};

export function buildLines({
  candidates,
  rows,
  outcomes,
  choices,
}: BuildLinesOptions): ImportLine[] {
  return candidates.flatMap((candidate, index) => {
    const outcome = outcomes[index];
    const row = rows[index];
    if (!outcome || row === undefined) return [];
    const group = groupOf(outcome);
    const chosen = choices.get(row);
    const fits = chosen !== 'update' || group === 'richer';
    const choice = chosen && fits ? chosen : usualChoice[group];
    return [{ row, candidate, outcome, group, choice }];
  });
}

/**
 * What the budget is asked to do with a line. A known line is given too: the
 * budget keeps the bank's id then, and finds it sooner the next time.
 */
export function toCandidate({
  candidate,
  group,
  choice,
}: ImportLine): ImportCandidate {
  return {
    ...candidate,
    skipTransaction: choice === 'skip' && group !== 'known',
    forceAddTransaction:
      candidate.forceAddTransaction || (choice === 'add' && group !== 'new'),
  };
}
