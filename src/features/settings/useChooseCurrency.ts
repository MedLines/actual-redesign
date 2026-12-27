import { useBatch, usePreferenceActions } from '@/data';
import { getCurrency } from '@/lib/currencies';

/** Takes a currency together with the way its amounts are usually written. */
export function useChooseCurrency() {
  const { setPreference } = usePreferenceActions();
  const { batchBudgetUpdates } = useBatch();
  return (code: string) =>
    batchBudgetUpdates(async () => {
      await setPreference('defaultCurrencyCode', code);
      if (code === '') return;
      const { numberFormat, decimalPlaces, symbol, symbolFirst } =
        getCurrency(code);
      const needsSpace = !symbolFirst || symbol === code;
      await setPreference('numberFormat', numberFormat);
      await setPreference(
        'hideFraction',
        decimalPlaces === 0 ? 'true' : 'false',
      );
      await setPreference(
        'currencySymbolPosition',
        symbolFirst ? 'before' : 'after',
      );
      await setPreference(
        'currencySpaceBetweenAmountAndSymbol',
        needsSpace ? 'true' : 'false',
      );
    });
}
