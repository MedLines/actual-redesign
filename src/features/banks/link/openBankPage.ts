const isSafe = ({ protocol, hostname }: URL) =>
  protocol === 'https:' || (protocol === 'http:' && hostname === 'localhost');

/** Opens the page where a person says yes to their bank. The address comes from outside, so it can be anything. */
export function openBankPage(address: string): void {
  if (!isSafe(new URL(address))) {
    throw new Error('The page of a bank has to start with https');
  }
  window.open(address, '_blank', 'noreferrer');
}
