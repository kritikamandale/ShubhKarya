# Account and backend verification

## FIXED AND VERIFIED locally

- src/lib/auth/readiness.ts, src/app/api/auth/{login,register}, src/lib/validators/auth.schema.ts and src/proxy.ts. Missing database or signing configuration previously caused ambiguous server failures. Valid requests now fail safely with 503 on missing prerequisites. Email normalization is consistent. Role choice stays host or vendor. Existing guest and super_admin identities remain server controlled. The existing signup → login → dashboard flow remains intact. Email verification is separate and the existing login policy permits unverified users.
- src/lib/db/index.ts and src/app/api/health. The pool is shared, bounded to five connections per runtime, with connect and query timeouts. Health checks required columns, signing configuration and Redis separately. On isolated local PostgreSQL 19, migrations 001–003 produced 15 public tables with RLS, 92 indexes including constraint indexes and 30 foreign keys. Plain PostgreSQL used a test-only auth.uid() compatibility function. The server connected as the isolated database owner. This does not prove RLS with the hosted application role.
- Real Next HTTP requests against that database returned 201 for host and vendor registration and 200 on password login. Chromium verified malformed input, disallowed admin registration, duplicate 409, incorrect password 401, dashboard redirects, session renewal after removing the access cookie, refresh rotation, admin rejection 403 and logout revocation. JWT access and refresh cookies are HttpOnly, Strict and Secure on production builds. The CSRF cookie is intentionally script-readable. Proxy rejects cross-site writes on account routes. A general double-submit token enforcement mechanism was not verified.
- Password hashing uses bcrypt cost 12. Refresh digests and verification/reset tokens are hashed. Dedicated local test accounts exercised single-use verification and password reset via prepared token digests, including second-use rejection, session revocation and old session expiry returning 401. This tests token consumption independently of email delivery.
- src/app/api/{vendor/create,vendors,bookings}, src/lib/db/publicVendor.ts, src/lib/validators/event.schema.ts. Verified profile creation 201, vendor search and detail 200, event create 201, read and milestone update 200, foreign vendor access 403, minimal tracking response and booking insertion 201 with both participant lists returning the booking. Booking and vendor notification are now atomic. Sorted pagination uses a stable database tie breaker. Two dedicated profiles returned distinct results across pages for all five sort modes. Malformed cursor and limit returned 400. Chromium downloaded an Event Pass PDF and tracked it in a separate visitor context.
- Removed embedded pool credentials from check-vendors.mjs, scratch-check.mjs and seed-vendors.mjs. Staged pattern check found only local test PostgreSQL URLs. Historical exposure requires credential rotation.

## FIXED BUT NOT VERIFIED against live providers

Redis throttling and vendor cache invalidation in src/lib/{redis/client,utils/rateLimit}. Missing Redis uses local limits. Remote verified TLS and provider CA configuration. Account delivery error handling in src/lib/resend/client.ts and api/auth/recovery. Registration persists independently of message delivery. Password recovery now checks persistence and mail acceptance. Firebase push registration sends the server's token field and checks HTTP status. Provider calls in unit tests are isolated from external services.

## BLOCKED BY EXTERNAL CONFIGURATION

The reported hosted signup and login failure cannot be conclusively attributed to local configuration. Production URL, owner access, actual secrets, migration state, backups, grants, hosted Redis, email, SMS, storage, Firebase, payment webhooks and AI services remain unverified. Local health returned 503 with auth and database OK and Redis error. Pinecone embedding was unavailable locally. No real user data was accessed or modified.

## NOT FIXED

The unused OAuth callback still has no token exchange. No second auth system added. Live third-party flows, complete guest RSVP with a delivered invitation and every administrative mutation are outside the verified test set. The existing invitation smoke tests also accept an invalid-token page.
