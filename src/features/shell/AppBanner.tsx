import { useTranslation } from 'react-i18next';

import { FromActualBanner } from './fromActual/FromActualBanner';
import { releasesLink } from './help/helpLinks';

import {
  useAccounts,
  useAppVersion,
  useDevicePreferences,
  useIsFromActual,
  usePreferenceActions,
  useSaveState,
  useSyncStatus,
} from '@/data';
import { Banner, Button } from '@/design-system';
import { SyncBanner } from '@/features/sync';
import { paths, useDialog } from '@/navigation';

/** One message about the whole app at a time, a problem before news. */
export function AppBanner() {
  const { t } = useTranslation();
  const { data: saveState = 'saved' } = useSaveState();
  const { data: sync } = useSyncStatus();
  const { data: version } = useAppVersion();
  const { data: accounts } = useAccounts();
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const tour = useDialog('tour');
  const exporting = useDialog('export-budget');
  const isFromActual = useIsFromActual();
  if (saveState === 'taken-back') {
    return (
      <Banner
        title={t('Your last changes were not saved')}
        hue="red"
        actions={
          <Button size="small" onPress={() => exporting.open()}>
            {t('Export to Actual')}
          </Button>
        }
      >
        {t(
          'They are taken back, and everything before them is still here. Try them again.',
        )}
      </Banner>
    );
  }
  if (saveState === 'no-room') {
    return (
      <Banner
        title={t('Your last changes are not saved')}
        hue="red"
        actions={
          <Button size="small" href={paths.files()}>
            {t('See your budgets')}
          </Button>
        }
      >
        {t(
          'This browser is out of room. Delete a budget you do not need, or export this one before you close the page.',
        )}
      </Banner>
    );
  }
  if (sync?.state === 'error' && sync.problem.type !== 'network') {
    return <SyncBanner />;
  }
  if (!preferences || !version) return null;

  if (isFromActual) {
    if (preferences['ui.fromActualBannerClosed']) return null;
    return (
      <FromActualBanner
        onClose={() =>
          void setDevicePreferences({ 'ui.fromActualBannerClosed': true })
        }
      />
    );
  }

  const { current, latest } = version;
  const isNew =
    latest !== null &&
    latest !== current &&
    preferences.notifyWhenUpdateIsAvailable &&
    preferences['flags.updateNotificationShownForVersion'] !== latest;
  if (isNew) {
    return (
      <Banner
        title={t('Actual {{version}} is out', { version: latest })}
        icon="download"
        hue="sky"
        actions={
          <Button size="small" href={releasesLink} isExternal>
            {t('See what is new')}
          </Button>
        }
        onClose={() =>
          void setDevicePreferences({
            'flags.updateNotificationShownForVersion': latest,
          })
        }
      >
        {t('You have {{version}}.', { version: current })}
      </Banner>
    );
  }
  if (preferences['tour.introSeen'] || accounts?.length !== 0) return null;
  const endOffer = () => setDevicePreferences({ 'tour.introSeen': true });
  return (
    <Banner
      title={t('New to Actual?')}
      icon="help"
      hue="sky"
      actions={
        <Button
          size="small"
          onPress={() => {
            void endOffer();
            tour.open();
          }}
        >
          {t('Take a tour')}
        </Button>
      }
      onClose={() => void endOffer()}
    >
      {t('Six short steps show how a budget works.')}
    </Banner>
  );
}
