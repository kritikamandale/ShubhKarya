'use client';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import QRCode from 'react-qr-code';
import { useState, useRef, useEffect } from 'react';
import useSWR from 'swr';
import toast from 'react-hot-toast';
import { occasions } from '@/lib/constants/occasions';
import { progress, trackingUrl } from '@/lib/events/pass';
import { Timeline } from '@/components/events/Tracking';
import { Lotus } from '@/components/layout/Brand';
import { BookingList } from '@/components/events/Coordination';
type EventInfo = {
  templateId: string;
  id: string;
  passCode: string;
  title: string;
  eventType: string;
  status: string;
  milestones: string[];
  eventDate: string;
  venueCity: string;
  venueName: string;
  hostName: string;
  checklist: { id: string; title: string; completed: boolean; dueDate: string }[];
};
export default function Pass() {
  const { eventId } = useParams();
  const created = useSearchParams().get('created');
  const card = useRef<HTMLDivElement>(null);
  const [origin, setOrigin] = useState(''),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    setOrigin(location.origin);
  }, []);
  const url = '/api/events/' + eventId;
  const {
    data: e,
    error,
    mutate,
  } = useSWR<EventInfo>(url + '?view=pass', async (path: string) => {
    const res = await fetch(path);
    if (!res.ok) throw Error();
    const { event, hostName } = await res.json();
    return {
      ...event,
      hostName,
      eventType: occasions.find((o) => o.key === event.templateId)?.name || event.eventType,
    };
  });
  if (error) return <p role="alert">This pass is unavailable for this account.</p>;
  if (!e || !origin) return <p>Opening your pass…</p>;
  const link = trackingUrl(origin, e.passCode);
  const summary = progress(e);
  async function toggle(label: string) {
    if (!e) return;
    const milestones = e.milestones.includes(label)
      ? e.milestones.filter((m) => m !== label)
      : [...e.milestones, label];
    setBusy(true);
    try {
      await mutate(
        async () => {
          const r = await fetch(url, { method: 'PATCH', body: JSON.stringify({ milestones }) });
          if (!r.ok) throw Error();
          return { ...e, milestones };
        },
        { optimisticData: { ...e, milestones }, rollbackOnError: true }
      );
    } catch {
      toast.error('Could not update the milestone');
    } finally {
      setBusy(false);
    }
  }
  async function download() {
    if (!card.current || !e) return;
    setBusy(true);
    try {
      const { exportPass } = await import('@/lib/events/exportPass');
      await exportPass(e, summary.percent, link);
    } catch {
      toast.error('Unable to export your pass. Please retry.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <h1 className="text-3xl">
        {created ? 'Your celebration now has its own identity!' : 'Your Event Pass'}
      </h1>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <div className="min-w-0">
          <div ref={card} className="stationery">
            <Lotus />
            <strong>ShubhKarya · Event Pass</strong>
            <h2>{e.title}</h2>
            <p>
              {e.eventType.replaceAll('_', ' ')} ·{' '}
              {new Date(e.eventDate + 'T12:00').toLocaleDateString('en-IN', { dateStyle: 'long' })}
            </p>
            <p>{[e.venueName, e.venueCity].filter(Boolean).join(', ') || 'Venue to be decided'}</p>
            <p>Hosted by {e.hostName}</p>
            <hr />
            <code>{e.passCode}</code>
            <a href={link} className="my-4 block" aria-label="Track event">
              <QRCode
                value={link}
                size={164}
                level="M"
                style={{ background: 'white', padding: 12 }}
              />
            </a>
            <p>
              {e.status} · {summary.percent}% of milestones
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {['Copy Event ID', 'Share Event Pass'].map((label, i) => (
              <button
                className="sk-btn"
                key={label}
                onClick={async () => {
                  try {
                    if (i && navigator.share)
                      await navigator.share({ title: 'ShubhKarya Event Pass', url: link });
                    else {
                      await navigator.clipboard.writeText(i ? link : e.passCode);
                      toast.success(i ? 'Tracking link copied' : 'Event ID copied');
                    }
                  } catch {
                    toast.error('Unable to share. Copy the Event ID above.');
                  }
                }}
              >
                {label}
              </button>
            ))}
            <button className="sk-btn" disabled={busy} onClick={download}>
              Download PDF
            </button>
            <Link className="sk-btn" href={'/host/events/' + e.id}>
              Open Event Dashboard
            </Link>
          </div>
        </div>
        <div className="space-y-5">
          <Timeline data={summary} onChange={toggle} busy={busy} />
          <section className="sk-panel">
            <h2>Pending tasks</h2>
            {!e.checklist.some((t) => !t.completed) && 'No open tasks.'}
            {e.checklist
              .filter((t) => !t.completed)
              .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))
              .map((t) => (
                <p key={t.id}>
                  {t.title} · {t.dueDate || 'Undated'}
                </p>
              ))}
          </section>
        </div>
      </div>
      <BookingList eventId={e.id} />
    </div>
  );
}
