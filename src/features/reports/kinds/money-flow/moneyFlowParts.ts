import type { MoneyFlowNodeKind, MoneyFlowReport, RuleCondition } from '@/data';
import type { Hue, IconName } from '@/design-system';

export type FlowPart = {
  id: string;
  label: string;
  value: number;
  icon?: IconName;
  /** What its transactions have in common, when it has any. */
  conditions?: RuleCondition[];
};
export type FlowGroup = FlowPart & { hue: Hue; parts?: FlowPart[] };

type Naming = {
  nameOf: (kind: MoneyFlowNodeKind, name: string | null) => string;
  hueOf: (groupId: string) => Hue;
  iconOf: (categoryId: string) => IconName | undefined;
};

const incoming: readonly MoneyFlowNodeKind[] = [
  'source',
  'from-before',
  'from-savings',
  'overbudgeted',
  'available',
];

function conditionsOf(
  kind: MoneyFlowNodeKind,
  id: string,
): RuleCondition[] | undefined {
  switch (kind) {
    case 'category':
      return [{ field: 'category', op: 'is', value: id }];
    case 'category-group':
      return [{ field: 'category_group', op: 'is', value: id }];
    case 'uncategorized':
      return [{ field: 'category', op: 'is', value: null }];
    default:
      return undefined;
  }
}

/** The groups that take a share of the money, each with the categories under it. */
export function moneyFlowParts(
  { nodes, links }: MoneyFlowReport,
  { nameOf, hueOf, iconOf }: Naming,
): FlowGroup[] {
  const parentOf = new Map(links.map(({ from, to }) => [to, from]));
  const available = nodes.find(({ kind }) => kind === 'available');
  const entersFirst = new Set(
    links.filter(({ to }) => to === available?.id).map(({ from }) => from),
  );
  const toPart = ({ id, kind, name, amount }: (typeof nodes)[number]) => ({
    id,
    label: nameOf(kind, name),
    value: amount,
    conditions: conditionsOf(kind, id),
  });
  return nodes
    .filter(
      ({ id, kind }) =>
        !incoming.includes(kind) &&
        !entersFirst.has(id) &&
        kind !== 'category' &&
        kind !== 'other',
    )
    .map(group => {
      const parts = nodes
        .filter(({ id }) => id !== group.id && parentOf.get(id) === group.id)
        .map(part => ({
          ...toPart(part),
          icon: part.kind === 'category' ? iconOf(part.id) : undefined,
        }));
      return {
        ...toPart(group),
        hue: group.kind === 'category-group' ? hueOf(group.id) : 'gray',
        parts: parts.length > 0 ? parts : undefined,
      };
    });
}
