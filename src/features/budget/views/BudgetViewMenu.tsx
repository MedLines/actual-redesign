import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import { budgetViews, idsInView } from './budgetViews';
import { useBudgetView } from './useBudgetView';
import { useViewNames } from './useViewNames';

import type { BudgetMonth } from '@/data';
import { Menu, MenuItem } from '@/design-system';
import { formatMonth } from '@/lib/months';

type BudgetViewMenuProps = {
  budget: BudgetMonth;
  /** An `IconButton` or a `Button`. */
  trigger: ReactElement;
};

/** Picks which categories show, with how many each choice has. */
export function BudgetViewMenu({ budget, trigger }: BudgetViewMenuProps) {
  const { t } = useTranslation();
  const { view, setView } = useBudgetView(budget);
  const names = useViewNames(formatMonth(budget.month, 'MMMM'));
  return (
    <Menu label={t('Show')} align="start" trigger={trigger}>
      <MenuItem isSelected={view === null} onPress={() => setView(null)}>
        {t('All categories')}
      </MenuItem>
      {budgetViews.map(id => (
        <MenuItem
          key={id}
          detail={String(idsInView(budget, id).length)}
          isSelected={view === id}
          onPress={() => setView(id)}
        >
          {names[id].name}
        </MenuItem>
      ))}
    </Menu>
  );
}
