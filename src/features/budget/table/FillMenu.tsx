import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { CategoryMonth } from '../shared/budgetMonth';

import { FillMenuItems } from './FillMenuItems';

import { IconButton, Menu } from '@/design-system';

/** Fills the budget of a category from earlier months. */
export function FillMenu({
  category,
  month,
}: {
  category: CategoryMonth;
  month: string;
}) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const label = t('Set the budget of {{name}}', { name: category.name });
  return (
    <Menu
      label={label}
      align="end"
      onOpenChange={setIsOpen}
      trigger={
        <IconButton
          icon="chevron-down"
          label={label}
          size="tiny"
          look="quiet"
          appears="onRowHover"
        />
      }
    >
      {isOpen && <FillMenuItems category={category} month={month} />}
    </Menu>
  );
}
