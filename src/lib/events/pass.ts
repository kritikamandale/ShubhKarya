export const stages = [
  'Planning started',
  'Vendors being finalized',
  'Venue confirmed',
  'Bookings in progress',
  'Event preparation',
] as const;
export function parsePass(input: unknown) {
  if (typeof input !== 'string') return null;
  const id = input.trim().toUpperCase();
  return /^SK-[A-Z]{3}-\d{2}-[A-F0-9]{24}$/.test(id) ? id : null;
}
export function progress(event: { status: string; milestones: string[] }) {
  const steps = ['Event created', ...stages, 'Event completed'].map((label, i) => ({
    label,
    done:
      i === 0 ||
      (i === stages.length + 1 ? event.status === 'completed' : event.milestones.includes(label)),
  }));
  return {
    status: event.status,
    steps,
    percent: Math.round((100 * steps.filter((s) => s.done).length) / steps.length),
  };
}
export function trackingUrl(origin: string, id: string) {
  return origin + '/track-event#' + encodeURIComponent(id);
}
