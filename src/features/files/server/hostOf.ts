/** `budget.home.example` from the whole address of a server. */
export function hostOf(url: string): string {
  return URL.canParse(url) ? new URL(url).host : url;
}
