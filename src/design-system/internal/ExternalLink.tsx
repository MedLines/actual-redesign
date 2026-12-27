import type { AnchorHTMLAttributes } from 'react';

/** A link in written text. It opens beside the app, so nothing here is lost. */
export function ExternalLink({
  href,
  children,
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}
