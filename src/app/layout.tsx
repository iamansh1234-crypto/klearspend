import type { Metadata, Viewport } from 'next';
import { ClientLayout } from './client-layout';
import './globals.css';

export const metadata: Metadata = {
  title: 'KLEAR SPEND - Financial Clarity, Simplified',
  description: 'Manual-first finance tracking app for Gen Z',
  icons: {
    icon: '/images/klearlog.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="bg-gradient-to-br from-klear-off-white via-klear-off-white to-klear-off-white text-klear-dark">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
