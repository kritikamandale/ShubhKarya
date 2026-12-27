# ShubhKarya implementation report

[Pre-implementation audit](SHUBHKARYA_COMPREHENSIVE_AUDIT.md)

## Public design

The original .sk-light heading exclusion chain overrode the hero color, type size and line height. A zero-specificity exclusion now preserves the separate Journey styling and allows the intended section rules to win. The heading uses the requested capitalization “Every Celebration has a Story.” in Playfair, ivory #FFFAF1 and italic gold #FAD481. The same local vivaah.webp, asymmetric wine gradient, image positions, button treatments, floating four-field GET search and cream lotus transition remain. Browser checks confirmed computed heading and emphasis colors. I reviewed desktop, tablet and mobile renders, including the navbar, wedding lighting, CTA contrast and panel. Neither numbered WebP was available for direct comparison. The text brief, follow-up capitalization and existing styles were the reference.

The final photographic section now offers planning and occasion exploration on public pages. It leads into a burgundy footer with a fine double border, lotus ornament, five desktop columns, two tablet columns under the brand and stacked mobile sections. The year comes from the current date. Events and passes share the existing event list. FAQs point to the actual homepage heading. No configured privacy, terms, contact or social pages were found. These links are omitted. The signup checkbox states the basic account commitments inline. It needs owner review before launch.

## Accounts and server

- The login and registration routes now render dedicated forms. Shared email and password fields support autofill and visibility toggles. Registration confirms the password, uses the existing host/vendor roles, handles Indian mobile numbers and Unicode names, and requires terms acceptance on the server. Account creation and its audit record share a transaction. Unique constraint races return 409. Passwords use bcrypt and new passwords respect its 72-byte limit.
- The application uses its own jose tokens and Drizzle sessions. Supabase Auth was not added. Current account status, role and session validity come from PostgreSQL. Root-scoped HTTP-only SameSite Strict cookies allow silent access renewal and logout. Secure is enabled in production. Refresh uses the unique full-token digest and conditional rotation. Each protected request incurs a database lookup. Sessions issued before this change lack a session ID and require a new login.
- A single dashboard profile request replaces persisted local identity and multiple timers. Logout clears local state and navigates away. Changing a password revokes other sessions. Recovery revokes all sessions. New email verification tokens are stored as prefixed digests, with support for outstanding old links. Verification remains optional at login. Missing or identical signing keys fail closed. The callback only allows known dashboard targets and does not exchange OAuth codes.
- Profile edits normalize emails and invalidate old email verification. Booking queries validate status and UUID. Upload signing checks ownership or the matching invitation. Guest uploads send the signed transformation. Payment order validation checks currency, precision and booking value. The provider webhook uses its signature instead of customer cookies. Stale failure notifications cannot overwrite a completed payment. Cache deduplication now follows processing. Full provider settlement and webhook concurrency were not tested.
- No schema or migration changes. Migrations 001 through 003 and the existing unique indexes were sufficient. No live data, remote configuration, dependency or lockfile changes.

## Navigation and organization

Home moved from src/app/page.tsx to src/app/(public)/page.tsx and shares the same header, main and footer as other marketing pages. The Next 16 request boundary moved from src/middleware.ts to src/proxy.ts. Account form logic moved out of route files into the existing components/auth slots. Public links, account requests and media preferences now have shared modules.

Global smooth scrolling and a blanket margin on every ID interfered with positioning. A WebKit reproduction measured the sticky header entirely above the viewport after scrolling. The public header now uses fixed positioning with matching main padding and section margins based on its 80px or 66px height. One shared header listener uses the normal-scale visual viewport offset to compensate for WebKit panning. Native fragment links handle already-visible sections. Account links use document navigation across layouts to avoid inheriting scroll offsets. Other page links keep Next navigation and browser history. No scroll timers or repeated scroll calls. Desktop dashboards use document scrolling. Mobile dashboards keep a route-keyed scroll pane between the bars, preventing the bottom menu from covering wizard actions. A new mobile route remounts the pane, so an old pane position is not persisted separately.

## Local verification

- Local Next server on loopback port 3001, isolated PostgreSQL on 55490, existing test schema and generated test accounts. The connection was a database owner using the local Supabase compatibility functions. Hosted row policies were not exercised. No mocked login, registration or successful provider response was used for browser checks.
- Checked public pages at 320, 390, 768, 1280 and 1440 CSS pixels in Chromium. No horizontal overflow reported by the width check. All distinct navbar, CTA and footer destinations resolved, including expected login redirects. Browser scenarios cover anchor position, repeated route changes, back and forward, public search, login and signup, authorization, event creation, PDF download, tracking and restricted data. Browser emulation does not certify physical devices.
- Both account roles were created and signed in. Checked invalid input, duplicate registration, wrong password, refresh, reload, role denial, logout, revoked access and refresh. Host dashboard and events navigation returned to the top. With Resend absent, email recovery returned 503. A single-use digest seeded for a local test account exercised the real reset endpoint, reuse rejection, session revocation and sign-in with the new password. No verification or reset email was delivered.

## Checks and results

- Jest passed all 90 tests in seven unit and integration suites. ESLint reported 0 errors and 80 warnings.
- TypeScript passed after Next regenerated its stale development route validator. The first build had referenced the removed root page. The subsequent production build completed. The last account link change was also exercised on the running development server.
- Playwright ran 34 cases across Chromium and iPhone 13 WebKit. The initial run passed 30. Targeted reruns passed the four initial failures after scoping the password alert assertion, reserving space for mobile navigation and correcting WebKit header and account offsets. The final route and history pair passed in both browsers. These were separate runs. New-tab checks in Chromium measured zero scroll on vendors and pricing and 90px for How It Works under the 80px header.
- The browser checks covered the named public routes and representative host and vendor routes. The production build covered route compilation. Interactive checks did not cover every parameterized route, authenticated admin operation or third-party failure mode. Guest RSVP covered an invalid token. No physical-device certification.
- Git diff whitespace check passed.

## External configuration and limits

Supply DATABASE_URL, distinct JWT_SECRET and JWT_REFRESH_SECRET, NEXT_PUBLIC_APP_URL, RESEND_API_KEY and RESEND_FROM_EMAIL. SMS requires TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_PHONE_FROM. Cloudinary needs CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET. Payments require RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET. Redis, Firebase push and AI integrations were not tested against live services. The health check was degraded without Redis. Login and registration limits are in-memory per process. Existing remote still identifies Project_3. No commit, push or deployment.

## Working tree inventory

Relative to the input revision. D denotes the old location of a moved route or request boundary, M a tracked edit and ?? a new file.

- M  `src/app/(auth)/layout.tsx`
- M  `src/app/(auth)/login/page.tsx`
- M  `src/app/(auth)/register/page.tsx`
- M  `src/app/(dashboard)/layout.tsx`
- M  `src/app/(dashboard)/vendor/profile/page.tsx`
- M  `src/app/(guest)/memories/upload/[inviteToken]/page.tsx`
- M  `src/app/api/auth/callback/route.ts`
- M  `src/app/api/auth/change-password/route.ts`
- M  `src/app/api/auth/login/route.ts`
- M  `src/app/api/auth/logout/route.ts`
- M  `src/app/api/auth/refresh/route.ts`
- M  `src/app/api/auth/register/route.ts`
- M  `src/app/api/auth/verify-email/route.ts`
- M  `src/app/api/bookings/route.ts`
- M  `src/app/api/payments/create-order/route.ts`
- M  `src/app/api/payments/verify/route.ts`
- M  `src/app/api/payments/webhook/route.ts`
- M  `src/app/api/upload/route.ts`
- M  `src/app/api/users/me/route.ts`
- M  `src/app/brand.css`
- M  `src/app/globals.css`
- D  `src/app/page.tsx`
- M  `src/components/auth/LoginForm.tsx`
- M  `src/components/auth/Recovery.tsx`
- M  `src/components/auth/RegisterForm.tsx`
- M  `src/components/home/Home.tsx`
- M  `src/components/home/HowItWorks.tsx`
- M  `src/components/layout/Brand.tsx`
- M  `src/components/layout/Footer.tsx`
- M  `src/components/layout/MobileNav.tsx`
- M  `src/components/layout/Navbar.tsx`
- M  `src/components/vendors/VendorDiscoveryHero.tsx`
- M  `src/hooks/useAuth.ts`
- M  `src/lib/auth/jwt.ts`
- M  `src/lib/auth/session.ts`
- M  `src/lib/twilio/client.ts`
- M  `src/lib/validators/auth.schema.ts`
- D  `src/middleware.ts`
- M  `src/store/authStore.ts`
- M  `src/types/auth.types.ts`
- M  `tests/e2e/host-journey.test.ts`
- M  `tests/integration/auth.test.ts`
- ??  `docs/SHUBHKARYA_COMPREHENSIVE_AUDIT.md`
- ??  `docs/SHUBHKARYA_IMPLEMENTATION_REPORT.md`
- ??  `src/app/(auth)/account.css`
- ??  `src/app/(public)/page.tsx`
- ??  `src/components/auth/AccountFields.tsx`
- ??  `src/components/layout/SiteLink.tsx`
- ??  `src/components/layout/footer.css`
- ??  `src/components/layout/navigation.ts`
- ??  `src/hooks/useMotionPreference.ts`
- ??  `src/lib/auth/client.ts`
- ??  `src/lib/auth/request.ts`
- ??  `src/proxy.ts`
- ??  `tests/e2e/restoration.test.ts`
