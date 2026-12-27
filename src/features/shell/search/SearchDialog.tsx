import { SearchPalette } from './SearchPalette';

import { useFormDialog } from '@/navigation';

/** Finds everything in the budget and does everything that has a name. */
export function SearchDialog() {
  const { key, isOpen, close } = useFormDialog('search');
  return <SearchPalette key={key} isOpen={isOpen} onClose={close} />;
}
