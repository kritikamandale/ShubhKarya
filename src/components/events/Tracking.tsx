'use client';
import { useState, useEffect } from 'react';
import { progress } from '@/lib/events/pass';
import Link from 'next/link';
type Summary = ReturnType<typeof progress>;
export function Timeline({
  data,
  onChange,
  busy,
}: {
  data: Summary;
  onChange?: (label: string) => void;
  busy?: boolean;
}) {
  return (
    <section className="sk-panel">
      <p className="eyebrow">
        {data.status} · {data.percent}% of milestones
      </p>
      <progress max="100" value={data.percent} className="w-full accent-[#5C0A38]" />
      {data.steps.map(({ label, done }, i) => (
        <label key={label} className="flex gap-3 border-b border-black/10 py-3">
          <input
            type="checkbox"
            className="w-5 accent-[#5C0A38]"
            checked={done}
            disabled={!onChange || busy || !i || i === data.steps.length - 1}
            onChange={() => onChange?.(label)}
          />
          {label}
        </label>
      ))}
    </section>
  );
}
export default function Tracking() {
  const [id, setId] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [data, setData] = useState<Summary>();
  async function lookup(code: string) {
    setBusy(true);
    setData(undefined);
    setError('');
    try {
      const res = await fetch('/api/track-event', {
        method: 'POST',
        body: JSON.stringify({ id: code }),
      });
      const result = await res.json();
      if (res.ok) setData(result);
      else setError(result.error);
    } catch {
      setError('Unable to connect. Try again.');
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    const code = location.hash.slice(1);
    if (code) {
      setId(code);
      void lookup(code);
    }
  }, []);
  return (
    <div className="sk-light px-4 py-16">
      <div className="mx-auto max-w-xl">
        <p className="eyebrow">ShubhKarya · Event Pass</p>
        <h1>Track your event</h1>
        <p>
          Enter the ID from your pass to see planning milestones. Only the organizer can open the
          private workspace.
        </p>
        <form
          className="my-7 grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void lookup(id);
          }}
        >
          <label htmlFor="pass">Event ID</label>
          <input
            className="rounded-xl border bg-white p-3"
            disabled={busy}
            id="pass"
            required
            value={id}
            onChange={(e) => {
              setId(e.target.value);
              setData(undefined);
            }}
            placeholder="SK-…"
          />
          <button disabled={busy} className="sk-btn">
            {busy ? 'Looking up…' : 'Track Event'}
          </button>
        </form>
        {error && <p role="alert">{error}</p>}
        {data && <Timeline data={data} />}
        <Link className="my-5 block underline" href="/host/dashboard#passes">
          My Event Passes
        </Link>
      </div>
    </div>
  );
}
