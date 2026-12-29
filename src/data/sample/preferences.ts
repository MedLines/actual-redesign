import type { PreferenceSource } from '../source/preferences';
import type { DevicePreferences, SyncedPreferences } from '../types';

import type { DocumentStore } from './DocumentStore';
import type { SampleStorage } from './storage';

const defaultDevicePreferences: DevicePreferences = {
  theme: 'light',
  language: null,
  'ui.showClosedAccounts': false,
  'sidebar.accountsOpenState': {},
  sidebarWidth: null,
  sidebarCollapsed: false,
  'expand-splits': false,
  'budget.collapsed': [],
  'budget.summaryCollapsed': false,
  'budget.showHiddenCategories': false,
  maxMonths: 1,
  'payees.keptApart': [],
  'reports.hiddenCards': [],
  reportsViewLegend: true,
  reportsViewSummary: true,
  reportsViewLabel: false,
  singleKeyShortcuts: true,
  'schedules.showCompleted': false,
  'schedules.sort': null,
  'ui.fromActualBannerClosed': false,
  'tour.introSeen': false,
  'ui.designerNoteSeen': false,
  'ui.firstUsedAt': 0,
  notifyWhenUpdateIsAvailable: true,
  'flags.updateNotificationShownForVersion': null,
};

const CHOSEN = 'chosen-on-device';

/** What was said once is not said again after the sample starts again. */
export function keepWhatWasSeen(storage: SampleStorage, reset: () => void) {
  const seen =
    storage.read<Partial<DevicePreferences>>(CHOSEN)?.['ui.designerNoteSeen'];
  reset();
  if (seen) storage.write(CHOSEN, { 'ui.designerNoteSeen': true });
}

export function createPreferenceSource(
  store: DocumentStore,
  storage: SampleStorage,
): PreferenceSource {
  // Only what was chosen is kept, so a default can still change for everyone else.
  const readChosen = () => storage.read<Partial<DevicePreferences>>(CHOSEN);

  return {
    async getPreferences() {
      return store.document.preferences;
    },

    async setPreference(id, value) {
      store.amend(document => {
        const { [id]: _previous, ...others } = document.preferences;
        const preferences: SyncedPreferences =
          value === undefined ? others : { ...others, [id]: value };
        return { ...document, preferences };
      });
    },

    async getDevicePreferences() {
      return { ...defaultDevicePreferences, ...readChosen() };
    },

    async setDevicePreferences(fields) {
      storage.write(CHOSEN, { ...readChosen(), ...fields });
      store.notify(new Set(['device-preferences']));
    },
  };
}
