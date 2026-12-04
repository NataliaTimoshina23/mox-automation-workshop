'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Цех' },
  { href: '/workflow', label: 'AI Workflow' },
  { href: '/stack', label: 'Стек' }
];

export default function SiteNav() {
  const pathname = usePathname();

  return (
    <header className="fixed top-0 inset-x-0 z-50 nav-blur">
      <div className="container mx-auto max-w-6xl px-3 sm:px-4 h-14 flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <svg viewBox="0 0 24 24" className="w-6 h-6 text-spark spin-slow" fill="currentColor" aria-hidden>
            <path d="M12 8a4 4 0 100 8 4 4 0 000-8zm0 2.5A1.5 1.5 0 1112 13.5 1.5 1.5 0 0112 10.5zM11 1h2l.4 2.6a8.6 8.6 0 012.1.9l2.2-1.5 1.4 1.4-1.5 2.2c.4.7.7 1.4.9 2.1L21 9v2l-2.6.4a8.6 8.6 0 01-.9 2.1l1.5 2.2-1.4 1.4-2.2-1.5c-.7.4-1.4.7-2.1.9L13 19h-2l-.4-2.6a8.6 8.6 0 01-2.1-.9l-2.2 1.5-1.4-1.4 1.5-2.2a8.6 8.6 0 01-.9-2.1L3 11V9l2.6-.4c.2-.7.5-1.4.9-2.1L5 4.3l1.4-1.4 2.2 1.5c.7-.4 1.4-.7 2.1-.9L11 1z" />
          </svg>
          <span className="display text-sand text-sm sm:text-base whitespace-nowrap">
            <span className="sm:hidden">Цех</span>
            <span className="hidden sm:inline">
              Цех<span className="text-spark"> автоматизации</span>
            </span>
          </span>
        </Link>

        <nav className="flex items-center gap-0.5 sm:gap-1 min-w-0" aria-label="Основная навигация">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`px-2 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'text-spark bg-[rgba(255,176,32,0.12)]'
                    : 'text-cool hover:text-sand'
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <span className="chip hidden lg:inline-flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-ok pulse-dot inline-block" />
          смена · демо-бот онлайн
        </span>
      </div>
    </header>
  );
}