import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { expect, test } from 'vitest';

const root = join(process.cwd(), 'src/design-system');
const levels = ['primitives', 'composed'] as const;

const read = (path: string) => readFileSync(join(root, path), 'utf8');
const parts = levels.flatMap(level =>
  readdirSync(join(root, level))
    .filter(file => /^[A-Z]\w+\.tsx$/.test(file))
    .map(file => ({ level, name: file.replace('.tsx', '') })),
);
const pathOf = ({ level, name }: (typeof parts)[number]) => `${level}/${name}`;

test('INDEX.md has one line for every part, and none for a part that is gone', () => {
  const listed = [
    ...read('INDEX.md').matchAll(
      /^- (\w+): .+ `((?:primitives|composed)\/\w+)`$/gm,
    ),
  ].map(([, name, path]) => `${name} ${path}`);
  expect(listed.toSorted()).toEqual(
    parts.map(part => `${part.name} ${pathOf(part)}`).toSorted(),
  );
});

test('every name that INDEX.md points to is an export', () => {
  const exported = read('index.ts');
  const unknown = [...read('INDEX.md').matchAll(/`([A-Z]\w+)`/g)]
    .map(match => match[1] ?? '')
    .filter(name => !new RegExp(`\\b${name}\\b`).test(exported));
  expect(unknown).toEqual([]);
});

test('index.ts exports every part from its own file', () => {
  const sources = [...read('index.ts').matchAll(/from '\.\/(\w+\/\w+)'/g)].map(
    match => match[1],
  );
  expect(sources.toSorted()).toEqual(parts.map(pathOf).toSorted());
});

test('every part has stories, titled by its level, its group and its name', () => {
  const problems = parts.flatMap(part => {
    const path = `${pathOf(part)}.stories.tsx`;
    if (!existsSync(join(root, path))) return [`${path} is missing`];
    const title = /\btitle: '([^']+)'/.exec(read(path))?.[1] ?? 'no title';
    const level = part.level === 'primitives' ? 'Primitives' : 'Composed';
    const isRight = new RegExp(`^${level}/[^/]+/${part.name}$`).test(title);
    return isRight ? [] : [`${path}: ${title}`];
  });
  expect(problems).toEqual([]);
});

test('every part says what it is for', () => {
  const silent = parts.filter(
    part =>
      !/\*\/\nexport (?:function|const) /.test(read(`${pathOf(part)}.tsx`)),
  );
  expect(silent.map(pathOf)).toEqual([]);
});
