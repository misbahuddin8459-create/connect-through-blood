'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Droplets,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  ParallaxAmbientOrbs,
  ParallaxLayer,
  ParallaxSection,
} from '@/components/Parallax';
import {
  ALL_BLOOD_GROUPS,
  formatBloodGroupLabel,
  type BloodGroupCode,
} from '@/lib/blood';

export interface HomeUrgentItem {
  id: string;
  bloodGroup: BloodGroupCode;
  city: string;
  hospitalName: string;
  urgency: string;
  unitsNeeded: number;
}

export interface HomeStats {
  openRequests: number;
  availableDonors: number;
  confirmedMatches: number;
  urgentRequests: HomeUrgentItem[];
}

const COMMUNITY_STORIES = [
  {
    quote:
      'When my mother needed two O- units before surgery, the private bank quoted heavy processing charges. Through Connect Through Blood, two local donors met us at KEM Hospital within four hours—completely voluntarily.',
    author: 'Nikhil S., Mumbai',
    role: 'Patient Family',
  },
  {
    quote:
      'Seeing exactly which hospital ward needs my B- group makes donating personal and immediate. Every unit goes straight to a family without commercial middlemen.',
    author: 'Rohan D., Pune',
    role: 'Voluntary Donor',
  },
  {
    quote:
      'The eligibility check and compatibility guide gave me confidence as a first-time donor. Zero friction, transparent safety rules, and real human gratitude.',
    author: 'Meera N., Bengaluru',
    role: 'Regular Donor',
  },
];

/** Multi-section parallax home page showcasing all 5 brand gradients and live metrics. */
export function HomeShowcase({stats}: {stats: HomeStats}) {
  return (
    <main className="overflow-x-hidden">
      {/* 1. Crimson Pulse Hero with Multi-Plane Parallax */}
      <ParallaxSection
        theme="crimson"
        className="bg-grid-editorial relative min-h-[88vh] border-b border-white/10 py-20 lg:py-28"
      >
        <ParallaxAmbientOrbs variant="crimson" />

        {/* Floating blood-group constellation parallax badges */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
        >
          <ParallaxLayer speed={-0.32} horizontalSpeed={0.08} className="absolute right-[12%] top-20">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 font-display text-lg font-bold backdrop-blur-md">
              O-
            </span>
          </ParallaxLayer>
          <ParallaxLayer speed={0.26} horizontalSpeed={-0.06} className="absolute right-[44%] top-14">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 font-display text-xs font-bold backdrop-blur-md">
              AB+
            </span>
          </ParallaxLayer>
          <ParallaxLayer speed={0.22} horizontalSpeed={0.05} className="absolute bottom-20 left-[8%]">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 font-display text-sm font-bold backdrop-blur-md">
              B-
            </span>
          </ParallaxLayer>
        </div>

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <ParallaxLayer speed={-0.08} className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white/90">
              <HeartHandshake className="h-3.5 w-3.5 text-gratitude-rose" />
              Voluntary Peer-to-Peer Blood Network
            </span>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              Direct Blood Connection.{' '}
              <span className="bg-gradient-gratitude bg-clip-text text-transparent">
                Zero Intermediary Fees.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
              Connect Through Blood pairs patients and families directly with
              verified voluntary blood donors nearby—saving families from costly
              commercial blood purchases and blood bank service markups.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/find-blood"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-crimson-dark shadow-xl transition-transform hover:-translate-y-0.5"
              >
                <span>Find Compatible Blood</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/become-donor"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <span>Become a Voluntary Donor</span>
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-6 text-xs font-medium text-white/70">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-vital-teal" />
                Hospital-Only Cross-Matching
              </span>
              <span className="flex items-center gap-1.5">
                <Droplets className="h-4 w-4 text-gratitude-rose" />
                Consent-Gated Contact Privacy
              </span>
            </div>
          </ParallaxLayer>

          <ParallaxLayer speed={0.16} className="lg:col-span-5">
            <div className="surface-glass rounded-3xl p-6 shadow-2xl sm:p-7">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gratitude-rose">
                    Live Urgent Feed
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-white">
                    Active Requests Seeking Donors
                  </h2>
                </div>
                <span className="rounded-full bg-crimson-bright/80 px-3 py-1 font-sans text-xs font-semibold tabular-nums text-white ring-1 ring-white/20">
                  {stats.openRequests} Open
                </span>
              </div>

              <ul className="mt-4 space-y-3">
                {stats.urgentRequests.length > 0 ? (
                  stats.urgentRequests.slice(0, 3).map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-crimson font-display text-sm font-extrabold text-white ring-1 ring-white/20">
                          {formatBloodGroupLabel(item.bloodGroup)}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {item.hospitalName}
                          </p>
                          <p className="text-xs text-white/65">
                            {item.city} • {item.unitsNeeded} unit
                            {item.unitsNeeded > 1 ? 's' : ''} needed
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full border border-gratitude-rose/40 bg-gratitude-rose/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-gratitude-rose">
                        {item.urgency}
                      </span>
                    </li>
                  ))
                ) : (
                  <li className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm text-white/70">
                    All listed urgent requests are currently matched.
                  </li>
                )}
              </ul>

              <div className="mt-5 flex items-center justify-between gap-3 pt-2">
                <Link
                  href="/find-blood"
                  className="text-xs font-semibold text-white underline-offset-4 hover:underline"
                >
                  View all requests &amp; respond →
                </Link>
                <Link
                  href="/post-request"
                  className="rounded-full bg-gradient-assist px-4 py-2 text-xs font-semibold text-white"
                >
                  Post Urgent Need
                </Link>
              </div>
            </div>
          </ParallaxLayer>
        </div>
      </ParallaxSection>

      {/* 2. Live Tabular Impact Metrics */}
      <section className="border-b border-white/10 bg-ink-950 py-14">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="rounded-2xl border border-white/10 bg-ink-900/70 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/55">
              Open Requests
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold tabular-nums text-white">
              {stats.openRequests}
            </p>
            <p className="mt-1 text-xs text-white/60">Patients actively awaiting matches</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-ink-900/70 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/55">
              Available Donors
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold tabular-nums text-vital-teal">
              {stats.availableDonors}
            </p>
            <p className="mt-1 text-xs text-white/60">Verified voluntary pledges ready</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-ink-900/70 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/55">
              Direct Matches Logged
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold tabular-nums text-assist-magenta">
              {stats.confirmedMatches}
            </p>
            <p className="mt-1 text-xs text-white/60">Donor responses coordinated</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-ink-900/70 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/55">
              Platform Fee
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold tabular-nums text-gratitude-peach">
              $0
            </p>
            <p className="mt-1 text-xs text-white/60">Zero blood purchase or markup fees</p>
          </div>
        </div>
      </section>

      {/* 3. Trust Bridge (#4568dc -> #b06ab3) Parallax Split */}
      <ParallaxSection theme="bridge" className="py-24">
        <ParallaxAmbientOrbs variant="bridge" />
        <div className="relative z-10 mx-auto grid max-w-7xl items-start gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <ParallaxLayer speed={-0.1} className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
              How It Works
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
              Built to remove middlemen and financial stress.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/85">
              Commercial blood sourcing often adds heavy storage, processing, and
              replacement markups. Connect Through Blood enables direct
              donor-to-family coordination at the hospital ward itself.
            </p>
            <Link
              href="/about"
              className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/20 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-black/35"
            >
              <span>Read Safety &amp; Zero-Fee Charter</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </ParallaxLayer>

          <div className="grid gap-5 lg:col-span-7">
            <ParallaxLayer speed={0.08}>
              <article className="surface-glass rounded-3xl p-6">
                <span className="font-display text-xs font-bold uppercase tracking-[0.18em] text-vital-teal">
                  Step 01 — Publish or Filter
                </span>
                <h3 className="mt-2 font-display text-xl font-bold">
                  Post an urgent hospital request or filter compatible donors
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  Every request highlights required blood group, units, urgency,
                  and hospital location with instant ABO/Rh compatibility filtering.
                </p>
              </article>
            </ParallaxLayer>

            <ParallaxLayer speed={0.14}>
              <article className="surface-glass rounded-3xl p-6">
                <span className="font-display text-xs font-bold uppercase tracking-[0.18em] text-gratitude-peach">
                  Step 02 — Consent-Gated Direct Connect
                </span>
                <h3 className="mt-2 font-display text-xl font-bold">
                  Coordinate safely without exposing private details prematurely
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  Willing donors reveal contact details only when ready to respond,
                  logging a direct match response so families know help is coming.
                </p>
              </article>
            </ParallaxLayer>

            <ParallaxLayer speed={0.2}>
              <article className="surface-glass rounded-3xl p-6">
                <span className="font-display text-xs font-bold uppercase tracking-[0.18em] text-assist-sky">
                  Step 03 — Hospital Cross-Match
                </span>
                <h3 className="mt-2 font-display text-xl font-bold">
                  Donate directly inside the hospital blood unit
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  Licensed clinicians run standard safety screening and cross-matching
                  on-site, saving families commercial blood purchase costs.
                </p>
              </article>
            </ParallaxLayer>
          </div>
        </div>
      </ParallaxSection>

      {/* 4. Vital Clarity (#43c6ac -> #191654) Compatibility Quick-Jump */}
      <ParallaxSection theme="vital" className="py-24">
        <ParallaxAmbientOrbs variant="vital" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ParallaxLayer speed={-0.08} className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white/85">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive Compatibility Hub
            </span>
            <h2 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
              Check ABO &amp; Rh compatibility in seconds.
            </h2>
            <p className="mt-3 text-base text-white/85">
              Explore all 64 red-cell donor and recipient combinations—or ask the
              Help Assistant anytime from the bottom-right corner.
            </p>
          </ParallaxLayer>

          <ParallaxLayer speed={0.12} className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {ALL_BLOOD_GROUPS.map((group) => (
              <Link
                key={group}
                href={`/compatibility?group=${group}`}
                className="group flex flex-col items-center justify-center rounded-2xl border border-white/20 bg-ink-950/45 px-4 py-6 text-center backdrop-blur-md transition hover:-translate-y-1 hover:border-white/50 hover:bg-ink-950/70"
              >
                <span className="font-display text-2xl font-extrabold text-white">
                  {formatBloodGroupLabel(group)}
                </span>
                <span className="mt-1 text-[11px] font-medium text-white/70 group-hover:text-white">
                  View Matrix
                </span>
              </Link>
            ))}
          </ParallaxLayer>
        </div>
      </ParallaxSection>

      {/* 5. Warm Gratitude (#ffafbd -> #ffc3a0) Community Stories */}
      <ParallaxSection theme="gratitude" className="py-24">
        <ParallaxAmbientOrbs variant="gratitude" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ParallaxLayer speed={-0.08} className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-crimson-dark/80">
              Community Voices
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-gratitude-ink sm:text-4xl">
              Neighbors stepping up when minutes matter.
            </h2>
          </ParallaxLayer>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {COMMUNITY_STORIES.map((story, idx) => (
              <ParallaxLayer
                key={story.author}
                speed={0.06 + idx * 0.05}
                className="flex flex-col justify-between rounded-3xl border border-gratitude-ink/15 bg-white/65 p-7 shadow-lg backdrop-blur-md"
              >
                <p className="text-sm leading-relaxed text-gratitude-ink/90">
                  &ldquo;{story.quote}&rdquo;
                </p>
                <div className="mt-6 border-t border-gratitude-ink/10 pt-4">
                  <p className="font-display text-sm font-bold text-gratitude-ink">
                    {story.author}
                  </p>
                  <p className="text-xs font-medium text-gratitude-ink/70">
                    {story.role}
                  </p>
                </div>
              </ParallaxLayer>
            ))}
          </div>
        </div>
      </ParallaxSection>
    </main>
  );
}
