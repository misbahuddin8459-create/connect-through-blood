'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {Menu, X} from 'lucide-react';
import {useState} from 'react';
import {BrandMark} from '@/components/BrandMark';

interface NavItem {
  label: string;
  href: string;
}

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  {label: 'Home', href: '/'},
  {label: 'Find Blood', href: '/find-blood'},
  {label: 'Become a Donor', href: '/become-donor'},
  {label: 'Post Request', href: '/post-request'},
  {label: 'Compatibility', href: '/compatibility'},
  {label: 'About & Safety', href: '/about'},
];

/** Persistent top navigation header with active route indicator and mobile drawer. */
export function SiteHeader() {
  const pathname = usePathname() ?? '/';
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-assist-sky"
        >
          <BrandMark className="h-9 w-9 transition-transform duration-300 group-hover:scale-105" />
          <div className="leading-tight">
            <span className="block font-display text-base font-bold tracking-tight sm:text-lg">
              Connect Through Blood
            </span>
            <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-white/60">
              Zero-Fee Direct Network
            </span>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-white/12 text-white'
                    : 'text-white/75 hover:bg-white/5 hover:text-white'
                }`}
              >
                {item.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-[1px] h-[2px] rounded-full bg-gradient-assist"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/post-request"
            className="hidden rounded-full bg-gradient-crimson px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white ring-1 ring-white/25 transition-transform hover:-translate-y-0.5 sm:inline-flex"
          >
            Urgent Need
          </Link>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:bg-white/10 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-white/10 bg-ink-900/95 px-4 py-4 backdrop-blur-xl lg:hidden"
        >
          <ul className="flex flex-col gap-1.5">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                      active
                        ? 'bg-gradient-bridge text-white'
                        : 'text-white/80 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active ? <span className="text-xs opacity-80">Active</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
