import type { Metadata } from 'next';
import { Inter, Heebo, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { Toaster } from '@/components/ui/Toaster';
import { ConvexClientProvider } from './ConvexClientProvider';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const heebo = Heebo({
  subsets: ['hebrew', 'latin'],
  variable: '--font-heebo',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'VOXEL – הפכו תמונה לחפץ אמיתי',
  description: 'AI-powered 3D printing service. Upload a photo, get a printed object.',
  icons: { icon: '/favicon.ico' },
};

// Pre-hydration: read stored theme and apply it before paint to avoid FOUC.
// Runs once, inline, before React mounts.
const themeBootstrap = `(function(){try{var s=localStorage.getItem('theme');var c=document.cookie.match(/(?:^|; )theme=([^;]+)/);var t=s||(c&&c[1])||null;if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="he"
      dir="rtl"
      suppressHydrationWarning
      className={`${inter.variable} ${heebo.variable} ${jetbrainsMono.variable} ${spaceGrotesk.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <ConvexClientProvider>
          <ScrollProgressBar />
          <Toaster />
          <ErrorBoundary>{children}</ErrorBoundary>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
