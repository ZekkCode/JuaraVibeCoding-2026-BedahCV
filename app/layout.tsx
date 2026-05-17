import type {Metadata} from 'next';
import { Manrope, Playfair_Display } from 'next/font/google';
import './globals.css';
import { LanguageProvider } from './LanguageProvider';
import { SharedFileProvider } from './SharedFileContext';
import { AuthProvider } from './AuthProvider';
import { Header, Footer, AOSInit } from './LayoutClient';

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-sans',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://cv-roast-and-rescue-579995989574.asia-southeast2.run.app'),
  title: 'Bedah CV | Analisis ATS dan Kritik CV Berbasis AI',
  description: 'Tingkatkan kualitas CV Anda dengan analisis berbasis metrik. Unggah dokumen Anda dan dapatkan kritik membangun serta solusi penulisan berformat STAR untuk lolos screening ATS.',
  keywords: ['CV', 'Roast CV', 'Analisis CV', 'ATS Scanner', 'Review CV', 'AI', 'Resume', 'Format STAR', 'Lamar Kerja'],
  authors: [{ name: 'Zakaria', url: 'https://github.com/zakariamujur6' }],
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
  openGraph: {
    title: 'Bedah CV | Analisis ATS Berbasis AI',
    description: 'Tingkatkan kualitas CV Anda dengan analisis berbasis metrik menggunakan AI.',
    siteName: 'Bedah CV',
    url: 'https://cv-roast-and-rescue-579995989574.asia-southeast2.run.app',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Bedah CV Preview',
      },
    ],
    locale: 'id_ID',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bedah CV | Analisis ATS Berbasis AI',
    description: 'Tingkatkan kualitas CV Anda dengan analisis berbasis metrik menggunakan AI.',
    creator: '@zakariamujur6',
    images: ['/og-image.png'],
  },
  manifest: '/manifest.json',
};

import { ThemeProvider } from './components/ThemeProvider';

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${manrope.variable} ${playfairDisplay.variable}`} suppressHydrationWarning>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== 'undefined' && window.fetch) {
                try {
                  const originalFetch = window.fetch;
                  Object.defineProperty(window, 'fetch', {
                    get: function() { return originalFetch; },
                    set: function(v) { /* ignore overwrites to fix "Cannot set property fetch of #<Window> which has only a getter" */ },
                    configurable: true,
                    enumerable: true
                  });
                } catch(e) {}
              }
            `,
          }}
        />
      </head>
      <body suppressHydrationWarning className="bg-surface text-on-surface font-body-md antialiased min-h-screen flex flex-col transition-colors duration-300">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <LanguageProvider>
            <SharedFileProvider>
              <AuthProvider>
                <AOSInit />
                <Header />
                <main className="flex-1">
                  {children}
                </main>
                <Footer />
              </AuthProvider>
            </SharedFileProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
