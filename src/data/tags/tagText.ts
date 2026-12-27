/**
 * A tag runs from a single `#` to the next space or `#`. A doubled `##` is
 * plain text. From Actual's packages/loot-core/src/shared/tags.ts.
 */
const tagPattern = /(?<!#)#([^#\s]+)/g;

function escapePattern(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** The tags in a note, without their `#`, each once. */
export function tagsInText(text: string | null): string[] {
  const tags = [...(text ?? '').matchAll(tagPattern)].map(match => match[1]);
  return [...new Set(tags.filter(tag => tag !== undefined))];
}

/** The tags typed in a filter, with or without `#`. */
export function tagsInFilter(text: string): string[] {
  const tags = [...text.matchAll(/#*([^#\s]+)/g)].map(match => match[1]);
  return [...new Set(tags.filter(tag => tag !== undefined))];
}

export function hasTag(text: string | null, tag: string): boolean {
  return new RegExp(`(?<!#)#${escapePattern(tag)}([\\s#]|$)`).test(text ?? '');
}

export function renameTagInText(
  text: string,
  oldTag: string,
  newTag: string,
): string {
  const pattern = new RegExp(
    `(?<!#)#${escapePattern(oldTag)}(?=[\\s#]|$)`,
    'g',
  );
  return text.replace(pattern, () => `#${newTag}`);
}

/** Like `renameTagInText`, and leaves the new tag in a note only once. */
export function mergeTagInText(
  text: string,
  oldTag: string,
  newTag: string,
): string {
  const renamed = renameTagInText(text, oldTag, newTag);
  if (renamed === text) return text;
  const pattern = new RegExp(
    `\\s*(?<!#)#${escapePattern(newTag)}(?=[\\s#]|$)`,
    'g',
  );
  let isFirst = true;
  return renamed.replace(pattern, tag => {
    const kept = isFirst ? tag : '';
    isFirst = false;
    return kept;
  });
}

export type TextPart = { type: 'text' | 'tag'; text: string };

/** Cuts a note into plain text and tags, for showing tags as chips. */
export function splitTextByTags(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let end = 0;
  for (const match of text.matchAll(tagPattern)) {
    if (match.index > end) {
      parts.push({ type: 'text', text: text.slice(end, match.index) });
    }
    parts.push({ type: 'tag', text: match[1] ?? '' });
    end = match.index + match[0].length;
  }
  if (end < text.length) parts.push({ type: 'text', text: text.slice(end) });
  return parts.map(part =>
    part.type === 'text'
      ? { ...part, text: part.text.replaceAll('##', '#') }
      : part,
  );
}
