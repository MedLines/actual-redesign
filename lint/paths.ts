import { posix, relative, sep } from 'node:path';

/** The path of a linted file from the root of the project, with `/`. */
export function projectPath(context: { cwd: string; filename: string }) {
  return relative(context.cwd, context.filename).split(sep).join('/');
}

/** Tests and stories put parts together with made-up data, so most rules leave them alone. */
export const isTestOrStory = (path: string) =>
  /\.(?:test|spec|stories)\.tsx?$/.test(path) || path.startsWith('e2e/');

/** Screens and the shell around them. */
export const isScreen = (path: string) =>
  /^src\/(?:features|app)\//.test(path) && !isTestOrStory(path);

/** The folders where a raw element or a React Aria part gets our look. */
export const isPrimitive = (path: string) =>
  /^src\/design-system\/(?:primitives|internal)\//.test(path);

/** Where an import leads, from the root of the project. `null` for a package. */
export function resolveImport(from: string, source: string): string | null {
  if (source.startsWith('@/')) return `src/${source.slice(2)}`;
  if (source.startsWith('.')) {
    return posix.join(posix.dirname(from), source);
  }
  return null;
}
