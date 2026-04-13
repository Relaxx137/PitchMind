import { ClerkProvider } from '@clerk/nextjs';
import { dark } from '@clerk/themes';
import { ToastProvider } from '../src/components/ToastProvider';
import './globals.css';

export const metadata = {
  title: 'PitchMind — AI-Powered B2B Sales Intelligence',
  description:
    'Enter a prospect and get a full sales intelligence package: company snapshot, pain points, personalized proposal, competitor battle card, and a 3-email follow-up sequence.',
  keywords: ['B2B sales', 'sales intelligence', 'AI sales tool', 'competitor analysis', 'pitch deck'],
  openGraph: {
    title: 'PitchMind — AI-Powered B2B Sales Intelligence',
    description: 'Generate personalized proposals, battle cards, and email sequences in seconds.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <ClerkProvider
          appearance={{
            // baseTheme: dark,
            variables: {
              colorPrimary: '#c9a84c',
              colorBackground: '#0b0d12',
              colorInputBackground: '#13151e',
              colorInputText: '#e2dfd6',
            },
          }}
        >
          <ToastProvider>{children}</ToastProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
