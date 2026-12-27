# ShubhKarya file inventory

Generated from the uncommitted working tree. The former (public) landing page has been consolidated into src/app/page.tsx and src/components/home.

## Modified

- .gitignore
- README.md
- jest.config.ts
- package-lock.json
- package.json
- playwright.config.ts
- public/.well-known/security.txt
- public/manifest.json
- src/app/(auth)/forgot-password/page.tsx
- src/app/(auth)/layout.tsx
- src/app/(auth)/login/page.tsx
- src/app/(auth)/register/page.tsx
- src/app/(auth)/reset-password/page.tsx
- src/app/(dashboard)/admin/dashboard/page.tsx
- src/app/(dashboard)/admin/events/page.tsx
- src/app/(dashboard)/admin/users/page.tsx
- src/app/(dashboard)/admin/vendors/page.tsx
- src/app/(dashboard)/host/dashboard/page.tsx
- src/app/(dashboard)/host/events/[eventId]/budget/page.tsx
- src/app/(dashboard)/host/events/[eventId]/page.tsx
- src/app/(dashboard)/host/events/[eventId]/timeline/page.tsx
- src/app/(dashboard)/host/events/new/page.tsx
- src/app/(dashboard)/host/events/page.tsx
- src/app/(dashboard)/layout.tsx
- src/app/(dashboard)/vendor/bookings/page.tsx
- src/app/(dashboard)/vendor/dashboard/page.tsx
- src/app/(dashboard)/vendor/earnings/page.tsx
- src/app/(dashboard)/vendor/profile/page.tsx
- src/app/(guest)/invite/[token]/page.tsx
- src/app/(guest)/layout.tsx
- src/app/(guest)/memories/upload/[inviteToken]/page.tsx
- src/app/(public)/about/page.tsx
- src/app/(public)/pricing/page.tsx
- src/app/(public)/vendors/[slug]/page.tsx
- src/app/(public)/vendors/page.tsx
- src/app/api/auth/login/route.ts
- src/app/api/auth/register/route.ts
- src/app/api/bookings/route.ts
- src/app/api/events/[eventId]/guests/send-invites/route.ts
- src/app/api/events/[eventId]/route.ts
- src/app/api/events/[eventId]/vendors/route.ts
- src/app/api/events/route.ts
- src/app/api/notifications/route.ts
- src/app/api/payments/verify/route.ts
- src/app/api/vendors/[vendorId]/reviews/route.ts
- src/app/api/vendors/[vendorId]/route.ts
- src/app/api/vendors/route.ts
- src/app/globals.css
- src/app/layout.tsx
- src/app/page.tsx
- src/components/ai/AIAssistant.tsx
- src/components/events/EventWizard.tsx
- src/components/layout/Footer.tsx
- src/components/layout/Navbar.tsx
- src/components/layout/Sidebar.tsx
- src/components/payments/BudgetTracker.tsx
- src/components/payments/PaymentButton.tsx
- src/components/pichwai/LotusLoader.tsx
- src/components/vendors/VendorCard.tsx
- src/lib/db/index.ts
- src/lib/db/schema.ts
- src/lib/groq/client.ts
- src/lib/redis/client.ts
- src/lib/resend/client.ts
- src/lib/resend/templates/BookingConfirmationEmail.tsx
- src/lib/resend/templates/EventReminderEmail.tsx
- src/lib/resend/templates/InviteEmail.tsx
- src/lib/resend/templates/PaymentReceiptEmail.tsx
- src/lib/resend/templates/RSVPConfirmationEmail.tsx
- src/lib/resend/templates/VendorWelcomeEmail.tsx
- src/lib/resend/transactional.ts
- src/lib/twilio/client.ts
- src/lib/validators/event.schema.ts
- src/middleware.ts
- src/styles/animations.css
- tests/e2e/host-journey.test.ts
- tests/integration/auth.test.ts
- tests/unit/jwt.test.ts

## Replaced route

- src/app/(public)/page.tsx

## New code, migrations, tests and documentation

- docs/SHUBHKARYA_DELIVERY.md
- docs/SHUBHKARYA_FILES.md
- docs/SHUBHKARYA_UI_UX_AUDIT.md
- src/app/(dashboard)/host/events/[eventId]/layout.tsx
- src/app/(dashboard)/host/events/[eventId]/pass/page.tsx
- src/app/(public)/track-event/page.tsx
- src/app/api/admin/[resource]/[id]/route.ts
- src/app/api/admin/[resource]/route.ts
- src/app/api/auth/recovery/route.ts
- src/app/api/auth/verify-email/route.ts
- src/app/api/events/[eventId]/documents/route.ts
- src/app/api/track-event/route.ts
- src/app/brand.css
- src/components/auth/Recovery.tsx
- src/components/events/Coordination.tsx
- src/components/events/Monitor.tsx
- src/components/events/Tracking.tsx
- src/components/home/Home.tsx
- src/components/home/Interactions.tsx
- src/components/layout/Brand.tsx
- src/components/layout/MotionPreferences.tsx
- src/lib/constants/occasions.ts
- src/lib/events/exportPass.ts
- src/lib/events/pass.ts
- supabase/migrations/002_event_pass.sql
- supabase/migrations/003_recovery.sql
- tests/e2e/pass.test.ts
- tests/unit/pass.test.ts

## New local images and icons

- public/icons/icon-128x128.png
- public/icons/icon-144x144.png
- public/icons/icon-152x152.png
- public/icons/icon-192x192.png
- public/icons/icon-384x384.png
- public/icons/icon-512x512.png
- public/icons/icon-72x72.png
- public/icons/icon-96x96.png
- public/icons/lotus.svg
- public/images/hero/vivaah.webp
- public/images/occasions/anniversary.webp
- public/images/occasions/babyshower.webp
- public/images/occasions/birthday.webp
- public/images/occasions/diya.webp
- public/images/occasions/engagement.webp
- public/images/occasions/festive.webp
- public/images/occasions/haldi.webp
- public/images/occasions/housewarming.webp
- public/images/occasions/jharokha.webp
- public/images/occasions/mehendi.webp
- public/images/occasions/naamkaran.webp
- public/images/occasions/puja.webp
- public/images/occasions/reception.webp
- public/images/occasions/roka.webp
- public/images/occasions/sangeet.webp
- public/images/occasions/wedding.webp
