/** A tag as it is saved: no `#` in front and no spaces. */
export function tagNameFrom(text: string): string {
  return text
    .trim()
    .replace(/^#+/, '')
    .replace(/[\s#]+/g, '-');
}
