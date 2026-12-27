import { useAddressState } from '@/navigation';

const spendingViews = ['so-far', 'days', 'biggest', 'months'] as const;

export type SpendingView = (typeof spendingViews)[number];

/** The chosen view of the spending card. It is in the address. */
export function useSpendingView(): [
  SpendingView,
  (view: SpendingView) => void,
] {
  const [address, setAddress] = useAddressState('spending');
  const view = spendingViews.find(each => each === address) ?? 'so-far';
  return [view, next => setAddress(next === 'so-far' ? null : next)];
}
