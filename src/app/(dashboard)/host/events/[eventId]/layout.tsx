'use client';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import useSWR from 'swr';
import { fetchData } from '@/components/events/Coordination';
export default function Workspace({ children }: { children: React.ReactNode }) {
  const { eventId } = useParams(),
    pathname = usePathname();
  const base = '/host/events/' + eventId;
  const { data } = useSWR('/api/events/' + eventId, fetchData);
  return (
    <>
      <nav aria-label="Event workspace" className="event-tabs">
        <Link href={base + '/pass'} className="font-mono text-sm break-all">
          {data?.event?.passCode || 'Event Pass'}
        </Link>
        <div className="flex gap-2 overflow-auto py-2">
          {[
            ['Overview', ''],
            ['Event Pass', '/pass'],
            ['Timeline', '/timeline'],
            ['Guests', '/guests'],
            ['Seating', '/seating'],
            ['Vendors', '/vendors'],
            ['Budget', '/budget'],
            ['Documents', '#documents'],
            ['Memories', '/memories'],
          ].map(([label, path]) => (
            <Link
              key={path}
              aria-current={pathname === base + path ? 'page' : undefined}
              className="chip"
              href={base + path}
            >
              {label}
            </Link>
          ))}
        </div>
      </nav>
      {children}
    </>
  );
}
