import { useEffect, useRef, useState } from 'react';

import type { SearchEntry } from './searchTypes';
import { useSearchGroups } from './useSearchGroups';

import { CommandPalette } from '@/design-system';

type SearchPaletteProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function SearchPalette({ isOpen, onClose }: SearchPaletteProps) {
  const [query, setQuery] = useState('');
  const groups = useSearchGroups(query);
  const chosen = useRef<SearchEntry | null>(null);

  // What was chosen opens after search has left the history, so Back goes to
  // the page and not to search.
  useEffect(() => {
    if (isOpen || !chosen.current) return;
    chosen.current.open();
    chosen.current = null;
  }, [isOpen]);

  const choose = (id: string) => {
    const entries = groups.flatMap(({ items }) => items);
    chosen.current = entries.find(entry => entry.id === id) ?? null;
  };
  return (
    <CommandPalette
      isOpen={isOpen}
      onOpenChange={onClose}
      query={query}
      onQueryChange={setQuery}
      groups={groups}
      onSelect={choose}
    />
  );
}
