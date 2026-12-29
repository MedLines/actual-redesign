import { css } from '@emotion/css';

import { type TransactionFilter, useFilters } from '@/data';
import { Button, useIsPhone } from '@/design-system';

/** The rest is under Filter. */
const MOST = { phone: 3, wide: 6 };

// A long name ends in dots.
const buttonClass = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  maxWidth: 'min(100%, 240px)',
});

type SavedFilterButtonsProps = {
  onPick: (filter: TransactionFilter) => void;
};

/** The saved filters, one press away while none is on. */
export function SavedFilterButtons({ onPick }: SavedFilterButtonsProps) {
  const { data: filters = [] } = useFilters();
  const most = useIsPhone() ? MOST.phone : MOST.wide;
  return filters.slice(0, most).map(filter => (
    <div key={filter.id} className={buttonClass}>
      <Button size="small" icon="bookmark" onPress={() => onPick(filter)}>
        {filter.name}
      </Button>
    </div>
  ));
}
