import { useBatch, useIsReadOnly, usePreferenceActions } from '@/data';
import { getCurrency } from '@/lib/currencies';

/** Takes a currency together with the way its amounts are usually written. */
export function useChooseCurrency() {
  const { setPreference } = usePreferenceActions();
  const { batchBudgetUpdates } = useBatch();
  const isReadOnly = useIsReadOnly();
  return (code: string) => {
    const choose = async () => {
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
    };
    // How amounts look can be set in every budget, but only some keep an undo.
    return isReadOnly ? choose() : batchBudgetUpdates(choose);
  };
}
