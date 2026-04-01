import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VoiceNote AI — Turn voice notes into clear summaries',
  description:
    'Upload any voice note or audio recording and instantly get a clean transcript, AI summary, and key points.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
