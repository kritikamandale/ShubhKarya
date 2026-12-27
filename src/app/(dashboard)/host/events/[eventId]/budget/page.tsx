'use client';
import { useParams } from 'next/navigation';
import useSWR from 'swr';
import { fetchData } from '@/components/events/Coordination';
import { BudgetTracker } from '@/components/payments/BudgetTracker';
export default function BudgetPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const { data, error, mutate } = useSWR('/api/events/' + eventId, fetchData);
  if (error) return <p role="alert">Unable to open this budget.</p>;
  if (!data?.event) return <p>Loading budget…</p>;
  return (
    <section className="space-y-5">
      <h1 className="text-3xl">Budget · {data.event.title}</h1>
      <BudgetTracker
        eventId={eventId}
        totalBudget={Number(data.event.totalBudget)}
        onBudgetUpdate={() => void mutate()}
      />
    </section>
  );
}
