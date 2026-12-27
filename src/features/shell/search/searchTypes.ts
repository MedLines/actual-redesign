import type { CommandGroup } from '@/design-system';

export type SearchEntry = CommandGroup['items'][number] & { open: () => void };

export type SearchGroup = {
  label: string;
  items: readonly SearchEntry[];
};
