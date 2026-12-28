import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';

import { useOpenSample } from '../fromActual/useOpenSample';
import { communityLink, documentationLink } from '../help/helpLinks';

import {
  useDevicePreferences,
  useIsFromActual,
  usePreferenceActions,
} from '@/data';
import { MenuDivider, MenuItem, MenuSection } from '@/design-system';
import { paths, useDialog } from '@/navigation';

/** What the name of the budget offers. */
export function BudgetMenuItems() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const rename = useDialog('rename-budget');
  const shortcuts = useDialog('shortcuts');
  const tour = useDialog('tour');
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const isFromActual = useIsFromActual();
  const openSample = useOpenSample();
  const exporting = useDialog('export-budget');
  const isNarrow = preferences?.sidebarCollapsed ?? false;
  return (
    <>
      {isFromActual ? (
        <>
          <MenuItem icon="file-up" onPress={() => exporting.open()}>
            {t('Export to Actual')}
          </MenuItem>
          <MenuItem icon="undo" onPress={() => void openSample()}>
            {t('Back to the sample')}
          </MenuItem>
        </>
      ) : (
        <MenuItem icon="pencil" onPress={() => rename.open()}>
          {t('Rename budget')}
        </MenuItem>
      )}
      <MenuItem icon="folder" keys={t('Ctrl O')} href={paths.files()}>
        {t('Switch budget')}
      </MenuItem>
      <MenuDivider />
      <MenuItem icon="plus" href={paths.newBudget()}>
        {t('New budget')}
      </MenuItem>
      <MenuItem
        icon="folder"
        href={`${paths.files()}?dialog=import-budget&item=actual`}
      >
        {t('Open your Actual budget')}
      </MenuItem>
      <MenuItem icon="file-up" href={`${paths.files()}?dialog=import-budget`}>
        {t('Move here from YNAB')}
      </MenuItem>
      <MenuDivider />
      <MenuItem
        icon="sidebar"
        onPress={() =>
          void setDevicePreferences({ sidebarCollapsed: !isNarrow })
        }
      >
        {isNarrow ? t('Wide sidebar') : t('Narrow sidebar')}
      </MenuItem>
      <MenuSection label={t('Help')}>
        <MenuItem icon="keyboard" keys="?" onPress={() => shortcuts.open()}>
          {t('Keyboard shortcuts')}
        </MenuItem>
        <MenuItem icon="help" onPress={() => tour.open()}>
          {t('Take a tour')}
        </MenuItem>
        <MenuItem icon="note" href={documentationLink(pathname)} isExternal>
          {t('Documentation')}
        </MenuItem>
        <MenuItem icon="external-link" href={communityLink} isExternal>
          {t('Ask the community')}
        </MenuItem>
      </MenuSection>
    </>
  );
}
