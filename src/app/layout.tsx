import type {Metadata} from 'next';
import {Plus_Jakarta_Sans, Syne} from 'next/font/google';
import type {ReactNode} from 'react';
import {HelpChatbot} from '@/components/HelpChatbot';
import {SiteFooter} from '@/components/SiteFooter';
import {SiteHeader} from '@/components/SiteHeader';
import './globals.css';

const displayFont = Syne({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
});

const sansFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'Connect Through Blood — Direct Voluntary Blood Donation',
  description:
    'Connect directly with voluntary blood donors to eliminate commercial blood bank fees and purchase costs.',
};

export default function RootLayout({children}: {children: ReactNode}) {
  return (
    <html lang="en" className={`${displayFont.variable} ${sansFont.variable}`}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <HelpChatbot />
      </body>
    </html>
  );
}
