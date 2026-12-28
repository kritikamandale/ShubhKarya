# Technical SEO and social previews

## FIXED AND VERIFIED locally

Previously the root had only a shared partial Open Graph definition. src/lib/seo.ts and public route entries now build page-specific titles, descriptions, canonicals, Open Graph and large Twitter cards from NEXT_PUBLIC_APP_URL. Private, guest and account routes inherit noindex. Without an HTTPS origin or on a Vercel preview, indexing is disabled. Site language remains en-IN with responsive viewport, local fonts, lotus icon and PWA manifest.

A production build used an isolated HTTPS test origin. GET /, /about, /pricing, /track-event and /vendors returned 200 with distinct titles, absolute canonicals, all 12 requested OG/Twitter fields and no localhost references. A real fixture profile rendered its business name in HTML and title, with a missing profile returning 404. Previously detail data depended on a client fetch. Login and registration returned noindex, nofollow. An unknown route returned 404. Thirteen unique internal link paths from the initial sample had no HTTP failures. This is not an authenticated crawl. Filtered vendor results remain client-driven.

The new public /shubhkarya-social.jpg uses existing hero photography and brand text. Verified 1200 × 630, 177245 bytes, HTTP 200, image/jpeg and a one-hour public cache with stale revalidation. The same URL is used for X. Parsed the homepage JSON-LD as Organization and WebSite. No fabricated business details, private Event markup or invisible breadcrumb trail. Robots and sitemap returned 200. The sitemap includes the five public routes and queries active, undeleted profiles, without synthetic dates. Robots disallows APIs, dashboards and guest-token areas and advertises the absolute sitemap.

## Local performance diagnostics

One Chromium sample each against local production output, no network shaping, other work running. Times in milliseconds. Blocking is the sum of long-task duration beyond 50 ms during the sample, not a Lighthouse score.

| Width | FCP | LCP | CLS | Blocking | Hero candidate |
|---|---:|---:|---:|---:|---:|
| 390 | 3056 | 7688 | 0.0023 | 1012 | 640 |
| 1366 | 936 | 936 | 0.0081 | 588 | 1920 |

Recorded 299811 encoded script bytes and 29741 CSS bytes in each initial sample. Hero was high priority, 43 images lazy, no missing alt attributes or horizontal overflow. See the image inventory for measured storage savings.

## NOT FIXED or BLOCKED BY EXTERNAL CONFIGURATION

Cold mobile LCP and blocking warrant additional profiling on deployed infrastructure. No field INP, Core Web Vitals pass, external social crawler cache, public domain canonical or live remote image availability was verified. The old GitHub homepage returned a Vercel deployment-not-found response. Verify the intended origin before enabling indexing. Check provider pages and social debuggers after release.
