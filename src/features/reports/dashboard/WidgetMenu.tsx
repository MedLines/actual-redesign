import { useTranslation } from 'react-i18next';

import type { ArrangeStep } from './layout';
import type { DashboardCards } from './useDashboardCards';

import { type DashboardWidget, useDashboardPages, useIsReadOnly } from '@/data';
import {
  IconButton,
  Menu,
  MenuDivider,
  MenuItem,
  MenuSection,
  useIsPhone,
} from '@/design-system';

type WidgetMenuProps = {
  widget: DashboardWidget;
  name: string;
  href: string;
  cards: DashboardCards;
  onRename?: () => void;
};

/** What can be done with a card. */
export function WidgetMenu({
  widget,
  name,
  href,
  cards,
  onRename,
}: WidgetMenuProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const isPhone = useIsPhone();
  const { data: pages = [] } = useDashboardPages();
  // The title of the card opens it too, so nothing is lost without the menu.
  if (isReadOnly) return null;
  const others = pages.filter(({ id }) => id !== widget.dashboard_page_id);
  const steps: { id: ArrangeStep; label: string; isWideOnly?: boolean }[] = [
    { id: 'back', label: t('Move back') },
    { id: 'forward', label: t('Move forward') },
    { id: 'narrower', label: t('Make narrower'), isWideOnly: true },
    { id: 'wider', label: t('Make wider'), isWideOnly: true },
    { id: 'shorter', label: t('Make shorter'), isWideOnly: true },
    { id: 'taller', label: t('Make taller'), isWideOnly: true },
  ];
  return (
    <Menu
      label={t('{{name}}, options', { name })}
      trigger={
        <IconButton
          icon="more"
          size="row"
          look="quiet"
          label={t('{{name}}, options', { name })}
          hasTooltip={false}
        />
      }
    >
      <MenuItem href={href}>{t('Open')}</MenuItem>
      {onRename && <MenuItem onPress={onRename}>{t('Rename')}</MenuItem>}
      {steps
        .filter(
          ({ id, isWideOnly }) =>
            !(isWideOnly && isPhone) && cards.canArrange(widget.id, id),
        )
        .map(({ id, label }) => (
          <MenuItem key={id} onPress={() => void cards.arrange(widget.id, id)}>
            {label}
          </MenuItem>
        ))}
      <MenuItem onPress={() => void cards.duplicate(widget, name)}>
        {t('Duplicate')}
      </MenuItem>
      {others.length > 0 && (
        <MenuSection label={t('Copy to')}>
          {others.map(page => (
            <MenuItem
              key={page.id}
              onPress={() => void cards.copyTo(widget.id, page)}
            >
              {page.name}
            </MenuItem>
          ))}
        </MenuSection>
      )}
      <MenuDivider />
      <MenuItem onPress={() => void cards.remove(widget.id, name)}>
        {t('Remove')}
      </MenuItem>
    </Menu>
  );
}
