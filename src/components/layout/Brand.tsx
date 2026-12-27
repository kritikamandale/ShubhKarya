'use client';
import { links } from './navigation';
import { SiteLink as Link } from './SiteLink';
import { Menu, X, Ticket, ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
export function Lotus() {
  return (
    <svg
      aria-hidden
      width="44"
      height="40"
      viewBox="-60 -50 120 108"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.2"
    >
      {[-62, -31, 0, 31, 62].map((a) => (
        <path key={a} transform={`rotate(${a} 0 26)`} d="M0 26 Q-26 -1 0 -35 Q26 -1 0 26Z" />
      ))}
      <path d="M-37 24 Q0 41 37 24 M0 33l-4 5 4 5 4-5Z" />
      <circle cy="-10" r="4" fill="currentColor" />
    </svg>
  );
}
export function Logo() {
  return (
    <Link className="sk-logo" href="/">
      <Lotus />
      ShubhKarya
    </Link>
  );
}
export function PublicNavbar() {
  const [open, toggle] = useState(false),
    [raised, raise] = useState(false),
    path = usePathname();
  useEffect(() => {
    const viewport = window.visualViewport;
    const scroll = () => {
      raise(scrollY > 20);
      // Some mobile browsers pan the visual viewport inside the layout viewport.
      // Keep the header visible at normal scale without following pinch zoom.
      const offset = viewport?.scale === 1 ? viewport.offsetTop : 0;
      document.documentElement.style.setProperty('--viewport-top', offset + 'px');
    };
    scroll();
    addEventListener('scroll', scroll, { passive: true });
    viewport?.addEventListener('scroll', scroll);
    viewport?.addEventListener('resize', scroll);
    return () => {
      removeEventListener('scroll', scroll);
      viewport?.removeEventListener('scroll', scroll);
      viewport?.removeEventListener('resize', scroll);
      document.documentElement.style.removeProperty('--viewport-top');
    };
  }, []);
  return (
    <header
      className={'sk-header ' + (raised ? 'raised' : '')}
      onKeyDown={(e) => {
        if (e.key === 'Escape') toggle(false);
      }}
      onClick={(e) => {
        if ((e.target as Element).closest('a')) toggle(false);
      }}
    >
      <Logo />
      <nav id="main-menu" className={open ? 'open' : ''}>
        {links.map(([label, url]) => (
          <Link key={url} aria-current={path === url ? 'page' : undefined} href={url}>
            {label}
          </Link>
        ))}
        <Link href="/login" className="mobile-only">
          Sign In
        </Link>
        <Link href="/host/events/new" className="mobile-only">
          Start Planning
        </Link>
      </nav>
      <div className="flex items-center gap-5">
        <Link className="track" href="/track-event">
          <Ticket size={18} /> Track Event
        </Link>
        <Link className="desktop-only" href="/login">
          Sign In
        </Link>
        <Link className="sk-btn desktop-only" href="/host/events/new">
          Start Planning <ArrowUpRight size={17} />
        </Link>
        <button
          className="mobile-only"
          aria-expanded={open}
          aria-controls="main-menu"
          aria-label="Menu"
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
