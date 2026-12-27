# ShubhKarya · pre-implementation audit

Static inspection of Project_3 (origin still uses that name). No local environment file or configured DATABASE_URL, JWT_SECRET or REDIS_URL was present. Code paths below describe intent, not verified production behavior.

## Architecture and route map
Next 16 App Router, React 19, Tailwind 4, TypeScript, next-pwa and CSP. Root and (public) both define /. Layouts wrap public, auth, guest and dashboard pages. Client forms, Zustand, SWR and fetch call route handlers. No active server actions found.
- / landing, /about identity, /pricing plans, /vendors search and /vendors/[slug] profile, reviews and booking.
- /login, /register and callback handle sign-in and onboarding. /forgot-password and /reset-password lack complete recovery.
- /host/dashboard overview, /host/events list, /new wizard under events, /host/events/[eventId] overview plus budget, guests, seating, timeline, vendors and memories. /host/{budget,guests,vendors,ai-assistant,settings} for cross-event work and account.
- /vendor/{dashboard,bookings,earnings} introductory shells, profile and settings contain actual forms. /admin/{dashboard,analytics,users,events,vendors} request absent admin APIs.
- /invite/[token] RSVP, /checkin/[eventId] attendance, /memories/upload/[inviteToken] guest media. Middleware treats some guest APIs differently from public pages.
- API families cover auth, users/me, events and subresources, guest, invite, memories, upload, vendor(s), bookings, payments, notifications, AI and health. Preserve these contracts.

## Identity and services
Host, vendor, super_admin and guest. Custom JWT cookies with refresh, middleware prefixes, permission helpers and handler ownership checks. Middleware currently sets response identity headers while several handlers read request headers. Refresh can exit before role checks. Preserve cookie names and correct forwarding.
Drizzle and pg use DATABASE_URL. SQL lives in supabase/migrations/001_initial_schema.sql. Supabase clients exist but are not the primary event or login path. Firebase notifications appear in payments. Redis supports caching and limits, Cloudinary uploads, Groq and Pinecone assistant/search, Razorpay orders/verification/webhooks, Resend and Twilio messaging. Provider keys, JWT secrets, encryption key and public app URL require environment configuration. Configured clients alone do not prove delivery.

## Existing UI
Navbar, Footer, Sidebar, MobileNav, Radix primitives, Pichwai cards/dividers/loader, TempleArch, Framer Motion variants, EventWizard, TaskList, TimelineBuilder, guest table, seating, album, BudgetTracker, VendorCard, filters, BookingModal, ReviewForm and AI chat. Public images include seven event PNGs, seventeen vendor PNGs and floral, lotus, peacock and Krishna SVGs. No dedicated photos for most rituals.
The final global overrides invert cream and dark brown. Broad important overrides, mixed light/dark surfaces and remote Samarkan under restrictive CSP risk poor contrast. Poppins, Playfair, Cinzel and Geist Mono are loaded through next/font. Exact original CSS tokens in cascade order:

- --samarkan-maroon:     #5C0A38;
- --samarkan-arch-gold:  #C09020;
- --samarkan-lotus-pink: #D9A0AD;
- --pichwai-dark-brown:    #2D1B00;
- --pichwai-mid-brown:     #5C3A1E;
- --pichwai-warm-brown:    #8B5E3C;
- --pichwai-light-brown:   #C4956A;
- --pichwai-saffron:       #FF6B00;
- --pichwai-saffron-deep:  #CC4A00;
- --pichwai-saffron-light: #FF9A3C;
- --pichwai-marigold:      #F4A825;
- --pichwai-marigold-pale: #FAD481;
- --pichwai-cream:         #FFF8E7;
- --pichwai-ivory:         #FDF3D0;
- --pichwai-pale-gold:     #F5E6B3;
- --pichwai-gold:          #D4AF37;
- --pichwai-gold-deep:     #B8860B;
- --pichwai-gold-light:    #EDD97A;
- --pichwai-peacock:       #006994;
- --pichwai-peacock-deep:  #004D70;
- --pichwai-peacock-teal:  #008080;
- --pichwai-peacock-light: #4FB3CF;
- --pichwai-lotus:         #C2185B;
- --pichwai-lotus-deep:    #880E4F;
- --pichwai-lotus-light:   #F48FB1;
- --pichwai-lotus-pale:    #FCE4EC;
- --pichwai-leaf:          #2E7D32;
- --pichwai-leaf-light:    #66BB6A;
- --pichwai-ruby:          #C62828;
- --pichwai-ruby-deep:     #8B0000;
- --pichwai-indigo-deep:   #1A237E;
- --pichwai-indigo:        #3949AB;
- --pichwai-mango:         #FFC107;
- --background:      #FFF8E7;
- --foreground:      #3E2000;
- --card-bg:         #FFFDF5;
- --border-gold:     rgba(201, 147, 58, 0.3);
- --border-brown:    rgba(62, 32, 0, 0.12);
- --shadow-pichwai:  0 4px 24px rgba(62, 32, 0, 0.08), 0 1px 4px rgba(201, 147, 58, 0.15);
- --shadow-card:     0 2px 16px rgba(62, 32, 0, 0.06);
- --gradient-saffron: linear-gradient(135deg, #FFF8E7 0%, #FFE0A0 100%);
- --gradient-indigo:  linear-gradient(135deg, #1A2799 0%, #3D4FFF 100%);
- --gradient-pichwai: linear-gradient(135deg, #1A0D00 0%, #3D4FFF 50%, #C9933A 100%);
- --card:         #FFFDF5;
- --card-fg:      #3E2000;
- --primary:      #C9933A;
- --primary-fg:   #3E2000;
- --secondary:    #006994;
- --secondary-fg: #FFF8E7;
- --accent:       #FF6B00;
- --accent-fg:    #FFF8E7;
- --muted:        #F5EFE6;
- --muted-fg:     #6B5244;
- --border:       #E8DCCA;
- --ring:         #C9933A;
- --destructive:  #C62828;
- --success:      #2E7D32;
- --warning:      #F4A825;
- --foreground:   #FFF8E7;
- --card-bg:      #2A0418;
- --card:         #2A0418;
- --card-fg:      #FFF8E7;
- --muted:        #4A0830;
- --muted-fg:     #E8C4A8;
- --border:       #4A0830;
- --border-gold:  rgba(201, 147, 58, 0.4);
- --background:         #5C0A38;
- --foreground:         #FFF8E7;
- --pichwai-cream:      #5C0A38;
- --pichwai-ivory:      #4A0830;
- --pichwai-dark-brown: #EDD97A;
- --pichwai-mid-brown:  #E8C4A8;
- --muted-fg:           #C4A882;
- --muted:              rgba(80, 8, 48, 0.55);
- --border:             rgba(212, 160, 180, 0.25);
- --border-gold:        rgba(192, 144, 32, 0.45);

## Event lifecycle and gaps
Five steps collect type, basics, date/venue, budget and review. POST /api/events validates permission and Zod input, creates UUID, slug, invite token, template checklist/timeline and budget metadata, audits and returns event. JSONB values are stringified on insert. GET lists own nondeleted events. Detail checks host or super admin. Status is draft/published/ongoing/completed/cancelled. Keep UUID relationships to event_tasks, guests, bookings, payments, vendor_reviews, budget_items, event_memories and ai_chat_history. Vendor discovery uses cached category, city, price, rating, verification, keyword, sorting and cursor filters. Vendor event types appear in SQL but are absent from Drizzle columns. Cache key truncation risks filter overlap.
Jest covers JWT, permissions, rate limits, sanitation, state machine and auth integration. Playwright covers registration, access, invite, health and vendors. No pass tests.

## Plan
Consolidate landing route, share a lotus wordmark, ivory reading surfaces, maroon navigation accents, gold rules, local editorial photography, motion-aware stories and touch rails. Keep dashboard controls compact. Connect missing data views to role-scoped queries. Add immutable indexed pass code to events with database generation and backfill, separate from invitations. Return it on creation, lists, workspace and authorized bookings. QR links to a public lookup with only status and controlled milestone labels. Owner workspace retains tasks, financial details, documents and vendor records. Test migrations on isolated data and exercise public and protected routes locally.
