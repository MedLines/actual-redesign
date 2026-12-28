import type { Engine } from '../engine';

import type { Entry } from './History';

/** What Actual says when it would delete a preference, which it cannot. */
const CANNOT_DELETE = 'invalid-schema';

/** Goes back or forward in Actual's own history. */
export async function goThroughSteps(
  engine: Engine,
  direction: 'undo' | 'redo',
  steps: number,
  entry: Entry | undefined,
): Promise<void> {
  for (let step = 0; step < steps; step++) {
    try {
      await engine.send(direction);
    } catch (error) {
      // The preference stays as it is when there is none, and the step is done.
      const isKept =
        entry?.hasFirstValue && String(error).includes(CANNOT_DELETE);
      if (!isKept) throw error;
    }
  }
}
