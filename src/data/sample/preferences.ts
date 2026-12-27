import type { PreferenceSource } from '../source/preferences';
import type { DevicePreferences, SyncedPreferences } from '../types';

import type { DocumentStore } from './DocumentStore';
import type { SampleStorage } from './storage';

const defaultDevicePreferences: DevicePreferences = {
  theme: 'auto',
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
  'tour.introSeen': false,
  notifyWhenUpdateIsAvailable: true,
  'flags.updateNotificationShownForVersion': null,
};

export function createPreferenceSource(
  store: DocumentStore,
  storage: SampleStorage,
): PreferenceSource {
  const readDevice = (): DevicePreferences => ({
    ...defaultDevicePreferences,
    ...storage.read<Partial<DevicePreferences>>('device'),
  });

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
      return readDevice();
    },

    async setDevicePreferences(fields) {
      storage.write('device', { ...readDevice(), ...fields });
      store.notify(new Set(['device-preferences']));
    },
  };
}
