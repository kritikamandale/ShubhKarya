'use client';
import useSWR from 'swr';
import { fetchData } from './Coordination';
import toast from 'react-hot-toast';
export default function Monitor() {
  const { data, mutate, error } = useSWR<{
    recent: { id: string; passCode: string; status: string; serviceDate: string }[];
    reviews: { id: string; reviewText: string; rating: number; isPublished: boolean }[];
  }>('/api/admin/monitor', fetchData);
  const { data: health } = useSWR('/api/health', async (url) => (await fetch(url)).json());
  return (
    <section className="sk-panel">
      <h2>Platform health · {health?.status || 'Checking…'}</h2>
      {error ? (
        'Monitoring unavailable'
      ) : !data ? (
        'Loading activity…'
      ) : (
        <>
          <h3>Latest bookings</h3>
          {!data.recent.length && 'No bookings.'}
          {data.recent.map((b) => (
            <p key={b.id}>
              {b.passCode} · {b.serviceDate} · {b.status}
            </p>
          ))}
          <h3>Recent reviews</h3>
          {!data.reviews.length && 'No reviews.'}
          {data.reviews.map((r) => (
            <p key={r.id}>
              {r.rating}/5 · {r.reviewText}{' '}
              <button
                className="chip"
                onClick={async () => {
                  const res = await fetch('/api/admin/reviews/' + r.id, {
                    method: 'PATCH',
                    body: JSON.stringify({ isPublished: !r.isPublished }),
                  });
                  if (res.ok) await mutate();
                  else toast.error('Could not update review');
                }}
              >
                {r.isPublished ? 'Unpublish' : 'Publish'}
              </button>
            </p>
          ))}
        </>
      )}
    </section>
  );
}
