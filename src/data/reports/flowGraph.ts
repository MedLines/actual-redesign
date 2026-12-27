import type { SankeyMeta } from '../types';

import { groupBy, sumBy } from '@/lib/collections';
import { sum } from '@/lib/money';

export type MoneyFlowNodeKind =
  /** Money that came in with a category, a refund among them. */
  | 'source'
  /** What the months before left to use. */
  | 'from-before'
  /** More went out than came in. */
  | 'from-savings'
  /** More was budgeted than there is. */
  | 'overbudgeted'
  /** Where all money comes together. */
  | 'available'
  | 'category-group'
  | 'category'
  /** Small categories of one group together. */
  | 'other'
  | 'uncategorized'
  /** Nothing took it out of the accounts. */
  | 'kept'
  | 'to-budget'
  | 'for-next-month'
  | 'overspent-before';

export type MoneyFlowNode = {
  id: string;
  kind: MoneyFlowNodeKind;
  /** The name of the category or the group, `null` for any other kind. */
  name: string | null;
  amount: number;
};

export type MoneyFlowLink = { from: string; to: string; amount: number };

export type MoneyFlowGraph = {
  /** In the order to draw them. */
  nodes: MoneyFlowNode[];
  links: MoneyFlowLink[];
  /** What passes through the middle. */
  total: number;
};

/** A category and its money. */
export type FlowEntry = {
  id: string;
  name: string;
  groupId: string;
  groupName: string;
  isIncome: boolean;
  /** What came in with income, or went out with an expense. */
  amount: number;
};

type OtherFlow = { kind: MoneyFlowNodeKind; amount: number };

/** Collects nodes and links, and leaves out what has no money. */
class FlowGraph {
  readonly nodes: MoneyFlowNode[] = [];
  readonly links: MoneyFlowLink[] = [];

  add(
    { id, kind, name, amount }: MoneyFlowNode,
    link: { from?: string; to?: string } = {},
  ): void {
    if (amount <= 0) return;
    this.nodes.push({ id, kind, name, amount });
    const { from = id, to = id } = link;
    if (from !== to) this.links.push({ from, to, amount });
  }
}

const AVAILABLE = 'available';

function largestFirst<Item extends { amount: number }>(
  items: readonly Item[],
): Item[] {
  return items.toSorted((a, b) => b.amount - a.amount);
}

function groupsOf(entries: readonly FlowEntry[]) {
  return [...groupBy(entries, ({ groupId }) => groupId)].map(
    ([id, categories]) => ({
      id,
      name: categories[0]?.groupName ?? null,
      amount: sum(categories.map(({ amount }) => amount)),
    }),
  );
}

/** Adds the groups, their categories, and what was too small to show. */
function addSpent(
  graph: FlowGraph,
  entries: readonly FlowEntry[],
  { categorySort = 'per-group', categoryPercentage = 0 }: SankeyMeta,
): void {
  const inOrder = <Item extends { amount: number }>(items: readonly Item[]) =>
    categorySort === 'budget-order' ? items : largestFirst(items);
  const groups = inOrder(groupsOf(entries));
  for (const group of groups) {
    graph.add({ ...group, kind: 'category-group' }, { from: AVAILABLE });
  }

  const total = sum(entries.map(({ amount }) => amount));
  const smallest = (total * categoryPercentage) / 100;
  const isShown = ({ amount }: FlowEntry) => amount >= smallest;
  const categories = inOrder(entries.filter(isShown));
  const shown =
    categorySort === 'global'
      ? categories
      : groups.flatMap(({ id }) =>
          categories.filter(({ groupId }) => groupId === id),
        );
  for (const { id, name, amount, groupId } of shown) {
    graph.add({ id, kind: 'category', name, amount }, { from: groupId });
  }
  const hidden = sumBy(
    entries.filter(entry => !isShown(entry)),
    ({ groupId }) => groupId,
    ({ amount }) => amount,
  );
  for (const [groupId, amount] of hidden) {
    graph.add(
      { id: `other/${groupId}`, kind: 'other', name: null, amount },
      { from: groupId },
    );
  }
}

/** Leads what came in through the middle to where it went. */
export function buildFlow(
  entries: readonly FlowEntry[],
  before: readonly OtherFlow[],
  after: readonly OtherFlow[],
  meta: SankeyMeta,
): MoneyFlowGraph {
  const graph = new FlowGraph();
  const flowsIn = ({ isIncome, amount }: FlowEntry) =>
    isIncome ? amount > 0 : amount < 0;
  const sources = entries
    .filter(flowsIn)
    .map(entry => ({ ...entry, amount: Math.abs(entry.amount) }));
  const others = before.filter(({ amount }) => amount > 0);
  const total = sum([...sources, ...others].map(({ amount }) => amount));

  for (const { id, name, amount } of sources) {
    graph.add({ id, kind: 'source', name, amount }, { to: AVAILABLE });
  }
  for (const { kind, amount } of others) {
    graph.add({ id: kind, kind, name: null, amount }, { to: AVAILABLE });
  }
  graph.add({ id: AVAILABLE, kind: 'available', name: null, amount: total });
  const spent = entries
    .filter(entry => entry.amount !== 0 && !flowsIn(entry))
    .map(entry => ({ ...entry, amount: Math.abs(entry.amount) }));
  addSpent(graph, spent, meta);
  for (const { kind, amount } of after) {
    graph.add({ id: kind, kind, name: null, amount }, { from: AVAILABLE });
  }
  return { nodes: graph.nodes, links: graph.links, total };
}
