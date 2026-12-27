import { useNavigate } from 'react-router';

import type { SearchEntry } from './searchTypes';

import { usePayees, useTags } from '@/data';
import { tagHue } from '@/features/shared';
import { paths } from '@/navigation';

/** Payees and tags. */
export function useNameEntries() {
  const navigate = useNavigate();
  const { data: payees = [] } = usePayees();
  const { data: tags = [] } = useTags();
  return {
    payees: payees
      .filter(({ transfer_acct }) => transfer_acct === null)
      .map(({ id, name }): SearchEntry => ({
        id: `payee-${id}`,
        label: name,
        icon: 'store',
        open: () => void navigate(`${paths.payees()}?payee=${id}`),
      })),
    tags: tags.map((tag): SearchEntry => ({
      id: `tag-${tag.id}`,
      label: `#${tag.tag}`,
      icon: 'tag',
      hue: tagHue(tag),
      open: () => void navigate(`${paths.tags()}?tag=${tag.id}`),
    })),
  };
}
