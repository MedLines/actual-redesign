import { type BalanceForecastMeta, usePreferences } from '@/data';

/** What a forecast goes by. Only a tracking budget says what each month plans to keep. */
export function useForecastSource({ source }: BalanceForecastMeta) {
  const { data: preferences } = usePreferences();
  const isTracking = preferences?.budgetType === 'tracking';
  return {
    canUseBudget: isTracking,
    isFromBudget: isTracking && source === 'tracking-budget',
  };
}
