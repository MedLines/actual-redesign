import { Amount } from '@/design-system';

/** A total of a group that stands back behind its balance. */
export function GroupSum({ value }: { value: number }) {
  return <Amount value={value} fraction="hide" tone="dim" weight="regular" />;
}
