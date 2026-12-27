import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterAll, beforeAll, expect, test } from 'vitest';

/** A small project with the real config, so the rules from packages are tested the way they run. */
let project: string;
const root = process.cwd();

beforeAll(() => {
  project = mkdtempSync(join(tmpdir(), 'gate-'));
  for (const path of ['oxlint.config.ts', 'lint', 'node_modules']) {
    symlinkSync(join(root, path), join(project, path));
  }
  for (const level of ['primitives', 'composed']) {
    mkdirSync(join(project, 'src/design-system', level), { recursive: true });
  }
  writeFileSync(join(project, 'package.json'), '{ "type": "module" }');
});
afterAll(() => rmSync(project, { recursive: true, force: true }));

function lint(file: string, code: string) {
  const path = join(project, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, code);
  const { status, stdout, stderr } = spawnSync(
    join(root, 'node_modules/.bin/oxlint'),
    ['--quiet', '--format=default', file],
    { cwd: project, encoding: 'utf8' },
  );
  return { passes: status === 0, output: stdout + stderr };
}

const screen = 'src/features/budget/BudgetPage.tsx';

test('a clean screen passes', () => {
  const code = `import { useTranslation } from 'react-i18next';
import { css } from '@emotion/css';
import { Button, theme } from '@/design-system';
const pageClass = css({ display: 'grid', gap: theme.space[16] });
export function BudgetPage() {
  const { t } = useTranslation();
  return <div className={pageClass}><Button>{t('Add')}</Button></div>;
}
`;
  expect(lint(screen, code)).toMatchObject({ passes: true });
});

test.each([
  [
    'React Aria outside primitives',
    screen,
    "import { Button } from 'react-aria-components'; export const Save = Button;",
    /React Aria is wrapped once/,
  ],
  [
    'storage in a screen',
    screen,
    "export const theme = localStorage.getItem('theme');",
    /hooks in '@\/data'/,
  ],
  [
    'two components in one file',
    screen,
    'export function One() { return <div />; } export function Two() { return <div />; }',
    /Declare only one React component per file/,
  ],
  [
    'a file that is too long',
    'src/lib/long.ts',
    Array.from({ length: 251 }, (_, i) => `export const n${i} = ${i};`).join(
      '\n',
    ),
    /too many lines/,
  ],
  [
    'any',
    'src/lib/loose.ts',
    'export const loose = (value: any) => value;',
    /Unexpected `?any/,
  ],
  [
    'a primitive that any size fits',
    'src/design-system/primitives/Pill.tsx',
    'export function Pill({ size }: { size: string }) { return <span data-size={size} />; }',
    /size/,
  ],
  [
    'a rule switched off without a reason',
    'src/lib/quiet.ts',
    '// oxlint-disable-next-line no-console\nconsole.log(1);',
    /reason/,
  ],
])('the gate refuses %s', (_, file, code, message) => {
  const { passes, output } = lint(file, code);
  expect(passes).toBe(false);
  expect(output).toMatch(message);
});

test('React Aria is welcome in a primitive', () => {
  const code =
    "import { Button } from 'react-aria-components';\nexport const Pressable = Button;\n";
  expect(
    lint('src/design-system/primitives/Pressable.tsx', code),
  ).toMatchObject({ passes: true });
});
