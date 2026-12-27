# ShubhKarya

ShubhKarya helps families plan Indian celebrations, manage invitations and budgets, and coordinate vendors. Each event receives a permanent Event Pass. Public tracking exposes only fixed milestones and event status.

## Architecture

Next.js 16 App Router, React 19, TypeScript, Tailwind 4, Framer Motion, SWR, PostgreSQL and Drizzle. The interface pairs Playfair Display with Poppins, ivory reading surfaces, a maroon wordmark and Pichwai gold ornament.

## Database and configuration

Use a private development database. A fresh Supabase database needs migrations 001, 002 and 003 in order. Existing installations with 001 already applied need only 002 and 003. Apply them before starting this version. Migration 001 uses Supabase auth functions. Do not rely on schema push to install the Event ID trigger.

Set DATABASE_URL, distinct JWT_SECRET and JWT_REFRESH_SECRET, ENCRYPTION_KEY and NEXT_PUBLIC_APP_URL. Configure REDIS_URL for shared limits and caching. Resend needs RESEND_API_KEY and RESEND_FROM_EMAIL. Cloudinary, Razorpay, Groq, Pinecone, Firebase and Twilio require their respective provider settings for live use.

See [the audit](docs/SHUBHKARYA_UI_UX_AUDIT.md) and [implementation notes](docs/SHUBHKARYA_DELIVERY.md).

## Getting Started

First, install dependencies:
```bash
npm install
# or
pnpm install
```

Then, run the development server:
```bash
npm run dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure
- `src/app`: Next.js App Router containing public, auth, and dashboard routes.
- `src/components`: Reusable UI components, including the custom `VendorCard`, `VendorFilters`, and global `TempleArch` layouts.
- `src/lib`: Utility functions, constants, animations, and database configurations.
- `public`: Static assets, fonts, and images.

## License

This project is licensed under the MIT License.
