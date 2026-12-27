import { parsePass, progress, trackingUrl, stages } from '@/lib/events/pass';
import { EventUpdateSchema } from '@/lib/validators/event.schema';
const code = 'SK-WED-28-' + 'AB'.repeat(12);
test('normalizes manually entered IDs and rejects incomplete references', () => {
  expect(parsePass(' ' + code.toLowerCase())).toBe(code);
  expect(parsePass(code.slice(1))).toBeNull();
  expect(parsePass({ id: code })).toBeNull();
  expect(trackingUrl('https://example.test', code)).toBe(
    'https://example.test/track-event#' + code
  );
});
test('public timeline only contains fixed labels and explicit progress', () => {
  const data = progress({ status: 'draft', milestones: [stages[1], 'secret'] });
  expect(data.steps.filter((x) => x.done).map((x) => x.label)).toEqual([
    'Event created',
    stages[1],
  ]);
  expect(JSON.stringify(data)).not.toContain('secret');
  expect(progress({ status: 'completed', milestones: [...stages] }).percent).toBe(100);
});
test('event updates cannot assign IDs or arbitrary stage names', () => {
  expect(EventUpdateSchema.parse({ passCode: code })).toEqual({});
  expect(EventUpdateSchema.safeParse({ milestones: ['private note'] }).success).toBe(false);
});
