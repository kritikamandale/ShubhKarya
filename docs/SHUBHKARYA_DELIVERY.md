# ShubhKarya implementation notes

[Pre-change audit](SHUBHKARYA_UI_UX_AUDIT.md) · [Complete file inventory](SHUBHKARYA_FILES.md)

## Design and routes

The original #5C0A38 maroon, #C09020 arch gold, #C9933A primary gold, #FAD481 marigold and #FFF8E7 cream remain in use. A custom lotus mark, self-hosted Playfair Display and Poppins, ivory surfaces, framed photography and restrained motion tie the public site to the smaller workspace controls. The homepage moved into components/home so only one route owns /. MotionConfig and CSS honor reduced motion.

- / has a sticky header, occasion and date search, 14 alternating stories, two touch rails, vendor cards, process, sample pass, FAQ and footer. /about, /pricing, /vendors and /vendors/[slug] share navigation and branding. The latter two retain profile and quote flows. No testimonials were added.
- /login, /register, /forgot-password and /reset-password share the photograph and account shell. /api/auth/recovery uses single-use one-hour digests, transactionally changes the password and revokes refresh sessions. /api/auth/verify-email consumes the existing signup token.
- /host/dashboard shows pass cards, calendar, budget, pending tasks, bookings and notifications. /host/events and /host/events/new expose the list and wizard. /host/events/[eventId] shares navigation with pass, timeline, guests, seating, vendors, budget and memories. Documents lists stored contracts and receipts. The existing BudgetTracker is now wired to the actual item endpoints. Host guests, budget, vendors, AI assistant and settings retain their existing tools inside the updated shell.
- /vendor/dashboard, /vendor/profile, /vendor/bookings, /vendor/earnings and /vendor/settings cover onboarding, packages, photos, calendar, inquiries, quotes, messages with quotes, and recorded payments. Booking value and completed payments are separate.
- /admin/dashboard, /admin/analytics, /admin/users, /admin/events and /admin/vendors now have server queries. Staff can change sign-in access for non-admin accounts, verify vendors, search titles and passes, monitor recent bookings, moderate recent reviews and check platform health. Existing access tokens remain valid until expiry after access is disabled. Admin distribution charts use the latest 200 events. The moderation panel shows 30 recent rows.
- Guest invitations, check-in and upload retain their routes. Guest RSVP still uses its own invite token. No guest admission is granted by a pass.

## Tracking and permissions

1. Apply supabase/migrations/002_event_pass.sql and 003_recovery.sql in order after 001. Run on staging with a backup first. The events backfill and unique index require a write lock. The SQL trigger is essential. Use migrations instead of schema push.
2. PostgreSQL assigns SK, a three-letter category, the original event year and 96 random bits encoded as 24 hexadecimal characters. The code is permanent and independently indexed. Existing UUID, slug and invitation token stay intact. Old double-encoded event JSON is normalized. Code format and milestone constraints are checked in SQL.
3. Host or super_admin creation returns the pass, and the wizard opens /host/events/[eventId]/pass?created=1. The host email is read from PostgreSQL for optional Resend delivery. Copy shares the ID. Share sends only the tracking URL. Download produces a private PDF with host, date and location. Treat that document as private.
4. QR uses /track-event#ID. The browser posts the normalized ID in a JSON body. A per-process limit restricts repeated lookups. The query excludes deleted events and projects only status and controlled milestones. Responses omit financial, personal, guest, booking and internal identifiers. Anyone with the code can see this limited progress, including private events. The ID does not authenticate the viewer.
5. Seven fixed steps determine the displayed percentage. Creation and completed status come from the event, while the five intermediate steps reflect organizer updates. Checklist and booking records are displayed separately. Workspace access requires ownership or an administrator. Vendors receive the reference through their own bookings.
6. Middleware clears supplied identity headers and forwards validated session claims to route handlers. Cookie names, cache/storage identifiers, Cloudinary prefixes and the existing Git remote were retained. Public vendor responses omit bank and tax metadata. Profile updates cannot self-approve verification or ratings.

## Assumptions and operational limits

- Haldi, Mehendi, Sangeet and reception use wedding templates. Roka uses engagement and Naamkaran uses family_meetup. The wizard stores the selected suboccasion as templateId. Cinematography searches photography listings for a matching description. Date filtering excludes vendor-blocked dates and confirmed or in-progress bookings. An open result is not a reservation.
- The 17 locally generated editorial WebPs occupy about 1.94 MB. The images are synthetic, including the hero. The logo and manifest icons are local. Vendor cards use vendor-supplied media when available.
- Configure the real database, JWT secrets, mail sender and application URL before use. No external account or shared database was changed. The local origin still points at Project_3. Review the security contact for the intended GitHub repository before release.
- External email, SMS, Firebase push, Cloudinary storage, Pinecone, Groq, Razorpay and Redis were not exercised against live credentials. The health route correctly reported degraded in the absence of Redis. No deployment, push or commit was performed.

## Verification

| Check | Result |
| --- | --- |
| npm run type-check | Passed after Next regenerated the layout types |
| npm run lint | 0 errors, 91 warnings across the repository |
| npm test -- --runInBand | 90 passed across 7 Jest suites |
| Playwright | 30 passed across Chromium and iPhone 13 WebKit projects |
| npm run build | Passed on Next 16.2.9 with the middleware deprecation notice |
| git diff --check | Passed |

Playwright used a local server on 127.0.0.1 port 3001, with PLAYWRIGHT_BASE_URL, SK_TEST_HOST, SK_TEST_VENDOR and SK_TEST_PASSWORD set only for isolated testing. The pass journey requires those fixture accounts. It submitted the wizard, downloaded the PDF, updated milestones, followed the tracking URL in another session, and checked denial of unauthorized event, vendor list, document, milestone and admin access. Both PDF exports were rendered with Poppler and their QR codes decoded independently. The final vendor detail styling was also checked manually at desktop and mobile widths after the full browser run.

Local PostgreSQL 19 used empty auth.uid and auth.jwt compatibility functions for the Supabase-specific baseline. The test connection was the database owner, so these tests verified the application handlers and SQL constraints, not hosted RLS behavior. Migration 002 assigned an ID to a pre-existing event, and an attempted ID change raised the permanent ID exception. Migration 003 applied. An isolated vendor inquiry, quote and confirmation succeeded. Date searches excluded a blocked day, then excluded a newly confirmed day. No test listings or users were added to the application source or a shared database.

Rendered reviews included the homepage and lower sections, public marketplace and detail, about, pricing, tracking, account screens, host, vendor and admin dashboards, settings, list and event workspace routes. These were local browser checks, not physical-device certification. Guest RSVP tests exercised the invalid-token path. No real invitation was sent.
