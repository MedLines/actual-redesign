export const isSameName = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

/** The name itself, or with the first number that makes it one of its kind. */
export function freeName(name: string, taken: readonly string[]) {
  let free = name;
  for (let number = 2; taken.some(t => isSameName(t, free)); number++) {
    free = `${name} ${number}`;
  }
  return free;
}
