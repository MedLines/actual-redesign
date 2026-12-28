import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { createEngine, type Engine } from './engine';

/** Runs Actual's own code in a test, with its files in a folder of their own. */
export async function startNodeEngine(): Promise<Engine> {
  const api = await import('@actual-app/api');
  const dataDir = mkdtempSync(join(tmpdir(), 'actual-redesign-'));
  const { send } = await api.init({ dataDir, verbose: false });
  return createEngine(api, send);
}
