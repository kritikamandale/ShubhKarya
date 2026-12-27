'use client';
import Link from 'next/link';
import { Menu, X, Ticket, ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
export function Lotus() {
  return (
    <svg
      aria-hidden
      width="44"
      height="40"
      viewBox="-50 -44 100 90"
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
export const links = [
  ['Home', '/'],
  ['Explore Occasions', '/#occasions'],
  ['Find Vendors', '/vendors'],
  ['How It Works', '/#how'],
  ['About Us', '/about'],
];
export function PublicNavbar() {
  const [open, toggle] = useState(false),
    [raised, raise] = useState(false),
    path = usePathname();
  useEffect(() => {
    const scroll = () => raise(scrollY > 20);
    scroll();
    addEventListener('scroll', scroll);
    return () => removeEventListener('scroll', scroll);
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
