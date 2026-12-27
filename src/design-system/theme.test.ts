import { readFileSync } from 'node:fs';

import { expect, test } from 'vitest';

import { theme } from './theme';

const tokens = readFileSync('src/styles/tokens.css', 'utf8');
const defined = new Set(
  [...tokens.matchAll(/^\s+(--[\w-]+):/gm)].map(match => match[1]),
);
const used = new Set(
  [...JSON.stringify(theme).matchAll(/var\((--[\w-]+)\)/g)].map(
    match => match[1],
  ),
);

test('every name in theme.ts has a value in tokens.css', () => {
  expect([...used].filter(name => !defined.has(name))).toEqual([]);
});

test('every value in tokens.css has a name in theme.ts', () => {
  expect([...defined].filter(name => !used.has(name))).toEqual([]);
});
