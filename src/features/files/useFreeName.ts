import { useBudgetFiles } from '@/data';

/** The name itself, or with the first number that no other budget has. */
export function useFreeName(): (name: string) => string {
  const { data: files = [] } = useBudgetFiles();
  return name => {
    const isTaken = (candidate: string) =>
      files.some(file => file.name.toLowerCase() === candidate.toLowerCase());
    let free = name;
    for (let count = 2; isTaken(free); count++) free = `${name} ${count}`;
    return free;
  };
}
