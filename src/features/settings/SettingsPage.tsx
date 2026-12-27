import { useTranslation } from 'react-i18next';

import { AboutSection } from './AboutSection';
import { BudgetFactsSection } from './BudgetFactsSection';
import { BudgetSection } from './BudgetSection';
import { DataSection } from './DataSection';
import { FormatsSection } from './FormatsSection';
import { LookSection } from './LookSection';
import { ResetSection } from './ResetSection';
import { SampleReset } from './SampleReset';
import { SettingsPreview } from './SettingsPreview';
import { SidebarSection } from './SidebarSection';
import { useOpenSection } from './useOpenSection';

import { useIsReadOnly, usePreferences } from '@/data';
import { PageHeader, PageLayout, useIsPhone } from '@/design-system';
import { paths } from '@/navigation';

export function SettingsPage() {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const isPhone = useIsPhone();
  const { isSuccess } = usePreferences();
  useOpenSection(isSuccess);
  return (
    <PageLayout
      header={
        <PageHeader
          title={t('Settings')}
          backHref={isPhone ? paths.more() : undefined}
        />
      }
      side={isPhone ? undefined : <SettingsPreview />}
    >
      <LookSection />
      <FormatsSection />
      {!isPhone && <SidebarSection />}
      {isReadOnly ? <BudgetFactsSection /> : <BudgetSection />}
      <DataSection />
      {!isReadOnly && <ResetSection />}
      <AboutSection />
      {!isReadOnly && <SampleReset />}
    </PageLayout>
  );
}
