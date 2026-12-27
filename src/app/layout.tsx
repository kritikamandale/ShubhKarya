import { MotionPreferences } from '@/components/layout/MotionPreferences';
import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/playfair-display/wght.css';
import '@fontsource-variable/playfair-display/wght-italic.css';
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/cinzel-decorative/latin-700.css';
import './globals.css';
import './brand.css';
import { Toaster } from 'react-hot-toast';
export const metadata: Metadata = {
  title: {
    default: 'ShubhKarya — Smart Event Management',
    template: '%s | ShubhKarya',
  },
  description:
    "India's premier Pichwai-inspired smart event management platform. Plan weddings, pujas, corporate events and more with AI-powered assistance.",
  keywords: ['event management', 'wedding planning', 'India', 'vendors', 'ShubhKarya', 'Pichwai'],
  authors: [{ name: 'ShubhKarya' }],
  icons: { icon: '/icons/lotus.svg' },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'ShubhKarya',
  },
  openGraph: {
    type: 'website',
    siteName: 'ShubhKarya',
    title: 'ShubhKarya — Smart Event Management',
    description: "India's premier smart event management platform",
  },
};

export const viewport: Viewport = {
  themeColor: '#5C0A38',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN" className="h-full" suppressHydrationWarning>
      <body className="flex min-h-full flex-col bg-[var(--background)] text-[var(--foreground)] antialiased">
        <MotionPreferences>{children}</MotionPreferences>
        <Toaster />
      </body>
    </html>
  );
}
