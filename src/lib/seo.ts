import type { Metadata } from 'next';

const configured = process.env.NEXT_PUBLIC_APP_URL;
const url = configured ? new URL(configured) : null;
export const origin =
  url?.protocol === 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    ? url.origin
    : undefined;
export const indexable = Boolean(
  origin && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production')
);
export const paths = ['/', '/about', '/pricing', '/vendors', '/track-event'];
export function pageMetadata(path: string, title: string, description: string): Metadata {
  const fullTitle = title + ' | ShubhKarya';
  const canonical = origin && new URL(path, origin).href;
  const images = origin
    ? [
        {
          url: origin + '/shubhkarya-social.jpg',
          width: 1200,
          height: 630,
          type: 'image/jpeg',
          alt: 'ShubhKarya — newlyweds wearing rose garlands',
        },
      ]
    : [];
  return {
    title,
    description,
    robots: { index: indexable, follow: indexable },
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      title: fullTitle,
      description,
      url: canonical,
      siteName: 'ShubhKarya',
      type: 'website',
      images,
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images },
  };
}
