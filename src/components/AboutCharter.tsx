'use client';

import Link from 'next/link';
import {ArrowRight, HeartHandshake, Lock, ShieldCheck} from 'lucide-react';
import {
  ParallaxAmbientOrbs,
  ParallaxLayer,
  ParallaxSection,
} from '@/components/Parallax';

/** About, safety verification rules, and zero-fee direct matching charter. */
export function AboutCharter() {
  return (
    <main className="min-h-screen bg-ink-950">
      <ParallaxSection theme="gratitude" className="border-b border-gratitude-ink/15 py-20">
        <ParallaxAmbientOrbs variant="gratitude" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ParallaxLayer speed={-0.08} className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-crimson-dark/85">
              Our Mission &amp; Ethics
            </p>
            <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-gratitude-ink sm:text-5xl">
              Zero-Fee Direct Blood Charter
            </h1>
            <p className="mt-4 text-base leading-relaxed text-gratitude-ink/85">
              Connect Through Blood exists for one purpose: helping families
              facing urgent transfusions find voluntary community donors
              directly—saving them from commercial blood markups and bank fees.
            </p>
          </ParallaxLayer>
        </div>
      </ParallaxSection>

      {/* Commercial vs Direct Comparison */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Commercial Sourcing vs. Direct Matching
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-ink-900/75 p-7">
            <p className="text-xs font-bold uppercase tracking-wider text-gratitude-rose">
              Commercial / Brokered Path
            </p>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li>• High per-unit storage, processing, and scarcity markups</li>
              <li>• Opaque availability causing frantic calls across multiple banks</li>
              <li>• Heavy replacement deposit penalties when donors arrive late</li>
            </ul>
          </div>

          <div className="rounded-3xl border border-vital-teal/40 bg-vital-teal/10 p-7">
            <p className="text-xs font-bold uppercase tracking-wider text-vital-teal">
              Connect Through Blood (Voluntary Direct)
            </p>
            <ul className="mt-4 space-y-3 text-sm text-white">
              <li>• 100% voluntary donors—zero blood purchase or platform charges</li>
              <li>• Instant ABO/Rh compatibility filtering across local cities</li>
              <li>• Direct coordination at the patient&apos;s licensed hospital blood unit</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Safety & Privacy Pillars */}
      <ParallaxSection theme="bridge" className="border-t border-white/10 py-20">
        <ParallaxAmbientOrbs variant="bridge" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            <ParallaxLayer speed={0.06} className="surface-glass rounded-3xl p-6">
              <ShieldCheck className="h-6 w-6 text-vital-teal" />
              <h3 className="mt-4 font-display text-xl font-bold text-white">
                Hospital-Only Cross-Matching
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/80">
                Never donate or receive blood outside a licensed hospital or
                government-approved blood collection facility. Standard lab
                screening and cross-matching protect both donor and patient.
              </p>
            </ParallaxLayer>

            <ParallaxLayer speed={0.12} className="surface-glass rounded-3xl p-6">
              <Lock className="h-6 w-6 text-gratitude-peach" />
              <h3 className="mt-4 font-display text-xl font-bold text-white">
                Consent-Gated Contact Privacy
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/80">
                Phone numbers and emails stay masked by default inside the
                directory and are revealed only when a user intentionally
                chooses to coordinate a match.
              </p>
            </ParallaxLayer>

            <ParallaxLayer speed={0.18} className="surface-glass rounded-3xl p-6">
              <HeartHandshake className="h-6 w-6 text-assist-sky" />
              <h3 className="mt-4 font-display text-xl font-bold text-white">
                Strictly Non-Commercial
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/80">
                Soliciting or offering payment for blood violates both medical
                ethics and our community charter. Voluntary giving saves lives.
              </p>
            </ParallaxLayer>
          </div>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/find-blood"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-ink-950"
            >
              <span>Explore Live Directory</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/become-donor"
              className="rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20"
            >
              Join as a Voluntary Donor
            </Link>
          </div>
        </div>
      </ParallaxSection>
    </main>
  );
}
