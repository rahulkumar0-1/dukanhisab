import type { AppState, Settings } from '../../domain/types';

export type SettingsAction =
  | { type: 'updateSettings'; patch: Partial<Settings> };

export function reduceSettings(s: AppState, a: SettingsAction): AppState {
  return { ...s, settings: { ...s.settings, ...a.patch } };
}
