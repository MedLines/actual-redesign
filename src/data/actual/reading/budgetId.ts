import { readZip } from '../../zip';

/** Actual gives these to every budget of that kind, so they do not tell two apart. */
const sharedIds = new Set(['_demo-budget', '_test-budget']);

/** What Actual itself calls the budget in a file. */
export async function readBudgetId(
  bytes: Uint8Array,
): Promise<string | undefined> {
  try {
    const entries = await readZip(bytes);
    const metadata =
      entries.find(({ name }) => name === 'metadata.json') ??
      entries.find(({ name }) => name.endsWith('/metadata.json'));
    const text = new TextDecoder().decode(metadata?.bytes);
    const { id }: { id?: unknown } = JSON.parse(text);
    return typeof id === 'string' && !sharedIds.has(id) ? id : undefined;
  } catch {
    // The engine decides whether the file is good.
    return undefined;
  }
}
