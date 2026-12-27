import { createRequire } from 'node:module';

import type { Page } from '@playwright/test';
import type { AxeResults, RunOptions } from 'axe-core';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');

const options: RunOptions = {
  runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
};

type AxeWindow = Window & {
  axe: { run: (context: string, options: RunOptions) => Promise<AxeResults> };
};

/** What breaks the accessibility guidelines inside `selector`, one line for each. */
export async function findProblems(
  page: Page,
  selector = 'body',
): Promise<string[]> {
  await page.addScriptTag({ path: axePath });
  const { violations } = await page.evaluate(
    ([context, runOptions]) =>
      (window as unknown as AxeWindow).axe.run(context, runOptions),
    [selector, options] as const,
  );
  return violations.flatMap(({ id, help, nodes }) =>
    nodes.map(({ target }) => `${id}: ${help} (${target.join(' ')})`),
  );
}
