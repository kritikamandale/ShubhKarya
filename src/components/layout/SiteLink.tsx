import Link from 'next/link';
import type { ComponentProps } from 'react';

// Native fragments align even when the target is already partially visible.
export function SiteLink({ href, ...props }: ComponentProps<'a'> & { href: string }) {
  // Switching layouts can leave the previous visual viewport offset on mobile WebKit.
  const documentNavigation = href.includes('#') || /^\/(login|register|forgot-password|host|vendor)(?:[/?]|$)/.test(href)
  return documentNavigation ? <a href={href} {...props} /> : <Link href={href} {...props} />;
}
