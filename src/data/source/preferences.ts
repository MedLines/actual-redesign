import type {
  DevicePreferences,
  SyncedPreferenceId,
  SyncedPreferences,
} from '../types';

export interface PreferenceSource {
  getPreferences(): Promise<SyncedPreferences>;
  /** `undefined` goes back to the default. */
  setPreference<Id extends SyncedPreferenceId>(
    id: Id,
    value: SyncedPreferences[Id],
  ): Promise<void>;

  // Not in @actual-app/api yet

  getDevicePreferences(): Promise<DevicePreferences>;
  setDevicePreferences(fields: Partial<DevicePreferences>): Promise<void>;
}
