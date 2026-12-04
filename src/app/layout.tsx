import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Manrope, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';
import SiteNav from '@/components/SiteNav';
import './globals.css';

const manrope = Manrope({
  subsets: ['cyrillic', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-manrope'
});

const jetbrains = JetBrains_Mono({
  subsets: ['cyrillic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-jetbrains'
});

export const metadata: Metadata = {
  title: 'Цех автоматизации — Наталья Тимошина, AI-first Developer',
  description:
    'Демо-цех: от боли бизнеса до рабочей автоматизации за пять шагов. Интерактивное тестовое задание для MOX Creative Studio.'
};

export const viewport: Viewport = {
  themeColor: '#070b14'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className={`dark ${manrope.variable} ${jetbrains.variable}`}>
      <body className="font-sans antialiased min-h-screen flex flex-col">
        <div className="bg-mesh" aria-hidden />
        <div className="bg-grid" aria-hidden />
        <div className="bg-grain" aria-hidden />
        <SiteNav />
        <div className="flex-1 pt-14">{children}</div>
        <footer className="border-t border-line pt-6 pb-24 sm:pb-6 mt-12">
          <div className="container mx-auto px-4 max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-cool">
            <div>
              ⚙️ <span className="font-semibold text-sand">Цех автоматизации</span> · Наталья
              Тимошина · AI-first Developer
            </div>
            <nav className="flex gap-4">
              <Link href="/workflow" className="hover:text-spark transition-colors">
                AI Workflow
              </Link>
              <Link href="/stack" className="hover:text-spark transition-colors">
                Стек
              </Link>
              <Link href="/" className="hover:text-spark transition-colors">
                В цех
              </Link>
            </nav>
            <div className="font-mono text-xs text-cool/70">
              секреты только на сервере · .env.local вне git
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}