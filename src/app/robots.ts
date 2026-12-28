import type { MetadataRoute } from 'next';
import { indexable, origin } from '@/lib/seo';
export default function robots(): MetadataRoute.Robots {
  return indexable
    ? {
        rules: {
          userAgent: '*',
          allow: '/',
          disallow: [
            '/api/',
            '/host/',
            '/vendor/',
            '/admin/',
            '/invite/',
            '/checkin/',
            '/memories/',
          ],
        },
        sitemap: origin + '/sitemap.xml',
      }
    : { rules: { userAgent: '*', disallow: '/' } };
}
