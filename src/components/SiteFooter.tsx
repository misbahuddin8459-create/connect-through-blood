import Link from 'next/link';
import {BrandMark} from '@/components/BrandMark';

/** Global editorial footer reinforcing the 100% voluntary, zero-fee charter. */
export function SiteFooter() {
  return (
    <footer className="relative border-t border-white/10 bg-ink-950 text-white">
      <div
        aria-hidden="true"
        className="h-1 w-full bg-[linear-gradient(90deg,#6f0000,#4568dc,#43c6ac,#ffafbd,#ec6ead)]"
      />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <BrandMark className="h-8 w-8" />
            <span className="font-display text-lg font-bold tracking-tight">
              Connect Through Blood
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            A community-driven peer network connecting people in urgent need of
            blood directly with voluntary donors—helping families avoid blood
            purchase charges and intermediary bank markups.
          </p>
          <p className="mt-4 inline-flex items-center rounded-full border border-vital-teal/35 bg-vital-teal/10 px-3 py-1 text-xs font-semibold text-vital-teal">
            100% Voluntary • Zero-Fee Direct Connection
          </p>
        </div>

        <div>
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-white/60">
            Platform Pages
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm text-white/80">
            <li>
              <Link href="/" className="hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link href="/find-blood" className="hover:text-white">
                Find Blood
              </Link>
            </li>
            <li>
              <Link href="/become-donor" className="hover:text-white">
                Become a Donor
              </Link>
            </li>
            <li>
              <Link href="/post-request" className="hover:text-white">
                Post Request
              </Link>
            </li>
            <li>
              <Link href="/compatibility" className="hover:text-white">
                Compatibility Hub
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-white">
                About &amp; Safety
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-white/60">
            Safety Charter
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            All blood screening, cross-matching, and transfusions must occur at
            licensed hospital blood-collection units. Never pay or accept money
            for voluntary blood donation.
          </p>
          <p className="mt-3 text-xs text-white/50">
            Need help navigating? Use the floating Help Assistant on any page.
          </p>
        </div>
      </div>
    </footer>
  );
}
