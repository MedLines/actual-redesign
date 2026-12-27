/** Keeps as many labels as fit under a chart, the last one always among them. */
export function thinOut(
  labels: readonly (string | undefined)[],
  most: number,
): (string | undefined)[] {
  const step = Math.max(1, Math.ceil(labels.length / most));
  return labels.map((label, index) =>
    (labels.length - 1 - index) % step === 0 ? label : undefined,
  );
}
