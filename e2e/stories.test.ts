import { expect, test } from '@playwright/test';

import { findProblems } from './accessibility';

type StoryIndex = {
  entries: Record<string, { id: string; title: string; type: string }>;
};

for (const theme of ['light', 'dark']) {
  test(`every part works for everyone in the ${theme} theme`, async ({
    browser,
    request,
  }) => {
    test.setTimeout(300_000);
    const index = (await (
      await request.get('/index.json')
    ).json()) as StoryIndex;
    const ids = Object.values(index.entries)
      .filter(({ type }) => type === 'story')
      .map(({ id }) => id);
    expect(ids.length).toBeGreaterThan(100);

    const problems: string[] = [];
    const readSome = async () => {
      const page = await browser.newPage({ reducedMotion: 'reduce' });
      for (let id = ids.pop(); id; id = ids.pop()) {
        await page.goto(
          `/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};a11y.manual:!true`,
        );
        await page.locator('body.sb-show-main').waitFor();
        const found = await findProblems(page, '#storybook-root');
        problems.push(...found.map(problem => `${id}: ${problem}`));
      }
      await page.close();
    };
    await Promise.all(Array.from({ length: 4 }, readSome));
    expect(problems).toEqual([]);
  });
}
