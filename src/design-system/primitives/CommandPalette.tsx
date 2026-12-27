import {
  Autocomplete,
  Dialog,
  Header,
  Menu,
  MenuItem,
  MenuSection,
} from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { ModalFrame } from '../internal/ModalFrame';
import { truncate } from '../internal/styles';
import { theme, type Hue } from '../theme';

import { CategoryIcon } from './CategoryIcon';
import type { IconName } from './Icon';
import { Kbd } from './Kbd';
import { SearchField } from './SearchField';

const { color, corner, space, text, weight } = theme;

export type CommandGroup = {
  label: string;
  items: readonly {
    id: string;
    label: string;
    /** At the end of the line, such as an amount or a date. */
    detail?: string;
    icon?: IconName;
    hue?: Hue;
    /** The keys that do the same. */
    keys?: string;
  }[];
};

type CommandPaletteProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  query: string;
  onQueryChange: (query: string) => void;
  /** What was found for the query, the best first. */
  groups: readonly CommandGroup[];
  onSelect: (id: string) => void;
};

const dialogClass = css({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  minWidth: 0,
  height: '560px',
  maxHeight: '100%',
  padding: space[12],
  outline: 'none',
});
const listClass = css({
  marginTop: space[8],
  paddingBottom: space[20],
  overflow: 'hidden auto',
  scrollbarWidth: 'none',
  outline: 'none',
  maskImage: 'linear-gradient(currentColor calc(100% - 28px), transparent)',
});
const headerClass = css({
  padding: `${space[8]} ${space[12]} ${space[4]}`,
  color: color.inkSoft,
  fontSize: text.small,
});
const itemClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[12],
  minHeight: '40px',
  padding: `0 ${space[12]}`,
  borderRadius: corner.row,
  fontWeight: weight.medium,
  cursor: 'pointer',
  outline: 'none',
  '&[data-focused], &[data-hovered]': { background: color.fill },
});
const labelClass = css({ ...truncate, flex: 1 });
const detailClass = css({
  flex: 'none',
  color: color.inkDim,
  fontVariantNumeric: 'tabular-nums',
});
const emptyClass = css({
  padding: `${space[12]} ${space[12]} ${space[20]}`,
  color: color.inkSoft,
});

/** Finds a page, an account, a transaction or an action from anywhere. It opens with the keyboard, so it appears at once. */
export function CommandPalette({
  isOpen,
  onOpenChange,
  query,
  onQueryChange,
  groups,
  onSelect,
}: CommandPaletteProps) {
  const { t } = useTranslation();
  return (
    <ModalFrame
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      position="center"
      width={600}
      isInstant
    >
      <Dialog className={dialogClass} aria-label={t('Search')}>
        <Autocomplete inputValue={query} onInputChange={onQueryChange}>
          <SearchField
            label={t('Search')}
            value={query}
            onChange={onQueryChange}
            look="large"
            autoFocus
          />
          <Menu
            className={listClass}
            aria-label={t('Results')}
            onAction={id => {
              onOpenChange(false);
              onSelect(String(id));
            }}
            renderEmptyState={() => (
              <div className={emptyClass}>{t('Nothing found')}</div>
            )}
          >
            {groups
              .filter(group => group.items.length > 0)
              .map(group => (
                <MenuSection key={group.label}>
                  <Header className={headerClass}>{group.label}</Header>
                  {group.items.map(item => (
                    <MenuItem
                      key={item.id}
                      id={item.id}
                      textValue={item.label}
                      className={itemClass}
                    >
                      <CategoryIcon
                        hue={item.hue ?? 'gray'}
                        icon={item.icon}
                        name={item.label}
                        size={24}
                      />
                      <span className={labelClass}>{item.label}</span>
                      {item.detail !== undefined && (
                        <span className={detailClass}>{item.detail}</span>
                      )}
                      {item.keys !== undefined && <Kbd>{item.keys}</Kbd>}
                    </MenuItem>
                  ))}
                </MenuSection>
              ))}
          </Menu>
        </Autocomplete>
      </Dialog>
    </ModalFrame>
  );
}
