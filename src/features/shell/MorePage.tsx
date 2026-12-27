import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { useMoreRows } from './phone/useMoreRows';
import { ReadOnlyBanner } from './readOnly/ReadOnlyBanner';

import { useDevicePreferences, useIsReadOnly } from '@/data';
import {
  Card,
  CategoryIcon,
  Icon,
  ItemList,
  ListItem,
  PageHeader,
  PageLayout,
  Text,
  theme,
} from '@/design-system';
import { SyncState } from '@/features/sync';

/** Long names of budgets leave room for the name of the row. */
const endClass = css({
  display: 'flex',
  flex: 'none',
  alignItems: 'center',
  gap: theme.space[12],
  maxWidth: '180px',
  '& > :last-child': { flex: 'none', display: 'grid' },
});

/** Where a phone finds the pages that the sidebar has on a wide window. */
export function MorePage() {
  const { t } = useTranslation();
  const rows = useMoreRows();
  const isReadOnly = useIsReadOnly();
  const { data: preferences } = useDevicePreferences();
  // Once it is closed on the other pages, the ways out are only here.
  const isBannerHere =
    isReadOnly && preferences?.['ui.readOnlyBannerClosed'] === true;
  return (
    <PageLayout header={<PageHeader title={t('More')} />}>
      {isBannerHere && <ReadOnlyBanner />}
      <Card inset="rows">
        <ItemList label={t('More')}>
          {rows.map(({ name, icon, hue, href, state, stateTone = 'soft' }) => (
            <ListItem
              size="large"
              key={href}
              picture={<CategoryIcon hue={hue} icon={icon} size={38} />}
              name={name}
              href={href}
              end={
                <div className={endClass}>
                  <Text weight="medium" tone={stateTone} wrap="truncate">
                    {state}
                  </Text>
                  <Text tone="soft">
                    <Icon name="chevron-right" size={16} />
                  </Text>
                </div>
              }
            />
          ))}
        </ItemList>
      </Card>
      <SyncState />
    </PageLayout>
  );
}
