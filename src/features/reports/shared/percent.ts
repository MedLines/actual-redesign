/** `0.045` as `4.5`, without the noise that fractions bring. */
export function toPercent(share: number): number {
  return Number((share * 100).toFixed(2));
}

/** `4.5` as `0.045`. */
export function fromPercent(percent: number): number {
  return Number((percent / 100).toFixed(4));
}

/** `0.045` as `4.5%`, and what would round to nothing as `<1%`. */
export function formatPercent(share: number, decimals = 1): string {
  const smallest = 10 ** -(decimals + 2);
  if (share > 0 && share < smallest / 2) {
    return `<${formatPercent(smallest, decimals)}`;
  }
  return share.toLocaleString(undefined, {
    style: 'percent',
    maximumFractionDigits: decimals,
  });
}
