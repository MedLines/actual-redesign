import type { Transaction } from '../types';

import type { ReportData } from './reportData';

export type AccountTransfer = {
  from: string;
  fromName: string;
  to: string;
  toName: string;
  amount: number;
};

/** What each account sent to each other one. */
type TransferGraph = Map<string, Map<string, number>>;

/** The accounts of a circle in the order of the money, `null` without one. */
function findCircle(graph: TransferGraph): string[] | null {
  const finished = new Set<string>();
  const follow = (account: string, path: string[]): string[] | null => {
    const start = path.indexOf(account);
    if (start !== -1) return path.slice(start);
    if (finished.has(account)) return null;
    for (const next of graph.get(account)?.keys() ?? []) {
      const circle = follow(next, [...path, account]);
      if (circle) return circle;
    }
    finished.add(account);
    return null;
  };
  for (const account of graph.keys()) {
    const circle = follow(account, []);
    if (circle) return circle;
  }
  return null;
}

/** Takes out what came back to where it started, until no circle is left. */
function cancelCircles(graph: TransferGraph): void {
  for (
    let circle = findCircle(graph);
    circle !== null;
    circle = findCircle(graph)
  ) {
    const steps = circle.map((from, index) => {
      const to = circle?.[(index + 1) % circle.length] ?? from;
      const targets = graph.get(from) ?? new Map<string, number>();
      return { to, targets, amount: targets.get(to) ?? 0 };
    });
    const returned = Math.min(...steps.map(({ amount }) => amount));
    for (const { to, targets, amount } of steps) {
      if (amount > returned) targets.set(to, amount - returned);
      else targets.delete(to);
    }
  }
}

/**
 * What moved between the accounts, when both halves are among the rows. Follows
 * aggregateTransferPairs in Actual's reports/spreadsheets/sankey-spreadsheet.ts.
 */
export function accountTransfers(
  rows: readonly Transaction[],
  { context }: ReportData,
): AccountTransfer[] {
  const byId = new Map(rows.map(row => [row.id, row]));
  const graph: TransferGraph = new Map();
  for (const { account: from, amount, transfer_id } of rows) {
    const to = byId.get(transfer_id ?? '')?.account;
    if (to === undefined || to === from || amount >= 0) continue;
    const targets = graph.get(from) ?? new Map<string, number>();
    targets.set(to, (targets.get(to) ?? 0) - amount);
    graph.set(from, targets);
  }
  cancelCircles(graph);

  const nameOf = (id: string) => context.accounts.get(id)?.name ?? '';
  return [...graph]
    .flatMap(([from, targets]) =>
      [...targets].map(([to, amount]) => ({
        from,
        fromName: nameOf(from),
        to,
        toName: nameOf(to),
        amount,
      })),
    )
    .sort((a, b) => b.amount - a.amount);
}
