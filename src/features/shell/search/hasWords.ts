const plain = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Whether every word of the search is somewhere in the text, accents aside. */
export function hasWords(text: string, search: string): boolean {
  const target = plain(text);
  return plain(search)
    .split(/\s+/)
    .every(word => target.includes(word));
}
