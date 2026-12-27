import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { ChoiceRow } from './ChoiceRow';
import { SettingsSection } from './SettingsSection';

import {
  Button,
  ReorderableList,
  SettingRow,
  Switch,
  theme,
} from '@/design-system';
import { canHidePage, usePageNames, useSidebarPages } from '@/features/shell';

/** The switches stand under the other controls. */
const listClass = css({ paddingInline: theme.space[12] });

/** Which pages the sidebar has, in what order, and which one opens first. */
export function SidebarSection() {
  const { t } = useTranslation();
  const names = usePageNames();
  const { pages, startPage, savePages, saveStartPage, resetPages, isChanged } =
    useSidebarPages();
  return (
    <SettingsSection id="sidebar" title={t('Sidebar')}>
      <ChoiceRow
        label={t('Open first')}
        value={startPage}
        options={pages
          .filter(({ hidden }) => !hidden)
          .map(({ id }) => ({ id, label: names[id] }))}
        onChange={id => void saveStartPage(id)}
      />
      <div className={listClass}>
        <ReorderableList
          label={t('Pages in the sidebar')}
          items={pages.map(({ id, hidden }) => ({
            id,
            label: names[id],
            content: names[id],
            end: canHidePage(id) ? (
              <Switch
                label={t('Show {{page}} in the sidebar', { page: names[id] })}
                isSelected={!hidden}
                onChange={isShown =>
                  void savePages(
                    pages.map(page =>
                      page.id === id ? { id, hidden: !isShown } : page,
                    ),
                  )
                }
              />
            ) : undefined,
          }))}
          onReorder={ids =>
            void savePages(
              ids.flatMap(id => pages.filter(page => page.id === id)),
            )
          }
        />
      </div>
      {isChanged && (
        <SettingRow
          label={t('Every page, in the usual order')}
          description={t('Search always finds the pages you switch off')}
        >
          <Button size="small" onPress={() => void resetPages()}>
            {t('Put back')}
          </Button>
        </SettingRow>
      )}
    </SettingsSection>
  );
}
