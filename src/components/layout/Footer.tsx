'use client';
import { Logo, links } from './Brand';
import Link from 'next/link';
export function Footer() {
  return (
    <footer className="sk-footer">
      <Logo />
      <div className="flex flex-wrap gap-5 text-sm">
        {[...links, ['Pricing', '/pricing'], ['Track Event', '/track-event']].map(
          ([label, url]) => (
            <Link href={url} key={url}>
              {label}
            </Link>
          )
        )}
      </div>
      <small>© {new Date().getFullYear()} ShubhKarya</small>
    </footer>
  );
}
