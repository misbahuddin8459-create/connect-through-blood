'use client';

import Link from 'next/link';
import {Check, Clock, ShieldCheck, Sparkles, X} from 'lucide-react';
import {useState} from 'react';
import {
  ParallaxAmbientOrbs,
  ParallaxLayer,
  ParallaxSection,
} from '@/components/Parallax';
import {
  ALL_BLOOD_GROUPS,
  canDonateBlood,
  formatBloodGroupLabel,
  getCompatibleDonorGroups,
  getCompatibleRecipientGroups,
  type BloodGroupCode,
} from '@/lib/blood';

const PREP_TIMELINE = [
  {
    step: '01 • Hydrate & Fuel',
    title: 'Before Arriving at Hospital',
    body: 'Drink 500ml water, sleep 7+ hours, and eat a balanced iron-rich meal within 3 hours before donation.',
  },
  {
    step: '02 • Mini-Health Screen',
    title: '10-Minute Clinical Check',
    body: 'Hospital staff check hemoglobin, blood pressure, temperature, and confirm voluntary consent.',
  },
  {
    step: '03 • Direct Whole-Blood Draw',
    title: '8–10 Minute Donation',
    body: 'Sterile single-use collection bag draws 350–450ml. Cross-matching directly supports the patient.',
  },
  {
    step: '04 • 90-Day Recovery',
    title: 'Rest & Replenish',
    body: 'Enjoy fluids and rest for 15 minutes on-site. Red cells naturally regenerate before your next 90-day cycle.',
  },
];

const MYTHS = [
  {
    myth: 'Donating blood weakens your immune system permanently.',
    fact: 'Your body replaces fluid volume within 24–48 hours and red blood cells within weeks, with zero long-term weakness.',
  },
  {
    myth: 'You must pay blood banks to arrange safe blood.',
    fact: 'Hospital transfusion units routinely accept voluntary direct donors—eliminating commercial blood unit purchase markups.',
  },
  {
    myth: 'Only O- donors are useful in emergencies.',
    fact: 'Matching a patient’s exact ABO/Rh group preserves rare O- stock for trauma cases where blood typing hasn’t finished.',
  },
];

/** Interactive 8x8 ABO/Rh blood compatibility matrix, timeline, and myth-buster hub. */
export function CompatibilityHub({
  initialGroup = 'O_NEG',
}: {
  initialGroup?: BloodGroupCode;
}) {
  const [selectedGroup, setSelectedGroup] = useState<BloodGroupCode>(initialGroup);
  const [mode, setMode] = useState<'recipient' | 'donor'>('recipient');

  const activeMatches =
    mode === 'recipient'
      ? getCompatibleDonorGroups(selectedGroup)
      : getCompatibleRecipientGroups(selectedGroup);

  const selectedLabel = formatBloodGroupLabel(selectedGroup);

  return (
    <main className="min-h-screen bg-ink-950">
      <ParallaxSection theme="vital" className="border-b border-white/10 py-16 lg:py-20">
        <ParallaxAmbientOrbs variant="vital" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ParallaxLayer speed={-0.08} className="max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white/85">
              <Sparkles className="h-3.5 w-3.5" />
              Compatibility &amp; Education Hub
            </p>
            <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              ABO &amp; Rh Compatibility Matrix
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/85">
              Select any blood group below to inspect exact red blood cell
              donor and recipient matches before coordinating at the hospital.
            </p>
          </ParallaxLayer>
        </div>
      </ParallaxSection>

      {/* Interactive Selector + Live Match Summary */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="surface-glass rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMode('recipient')}
                className={`min-h-[44px] rounded-full px-5 py-2 text-sm font-semibold transition ${
                  mode === 'recipient'
                    ? 'bg-gradient-crimson text-white ring-1 ring-white/25'
                    : 'bg-white/5 text-white/75 hover:bg-white/10'
                }`}
              >
                I need Blood (Recipient)
              </button>
              <button
                type="button"
                onClick={() => setMode('donor')}
                className={`min-h-[44px] rounded-full px-5 py-2 text-sm font-semibold transition ${
                  mode === 'donor'
                    ? 'bg-gradient-vital text-white ring-1 ring-white/25'
                    : 'bg-white/5 text-white/75 hover:bg-white/10'
                }`}
              >
                I am a Donor
              </button>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full border border-vital-teal/40 bg-vital-teal/15 px-3 py-1 font-semibold text-vital-teal">
                O- = Universal Red-Cell Donor
              </span>
              <span className="rounded-full border border-bridge-violet/40 bg-bridge-violet/15 px-3 py-1 font-semibold text-white">
                AB+ = Universal Red-Cell Recipient
              </span>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {ALL_BLOOD_GROUPS.map((group) => {
              const isSelected = selectedGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => setSelectedGroup(group)}
                  className={`min-h-[56px] rounded-2xl border font-display text-lg font-extrabold transition ${
                    isSelected
                      ? 'border-white bg-gradient-assist text-white shadow-lg'
                      : 'border-white/15 bg-white/[0.04] text-white/80 hover:border-white/40'
                  }`}
                >
                  {formatBloodGroupLabel(group)}
                </button>
              );
            })}
          </div>

          <div className="mt-8 rounded-2xl border border-white/15 bg-ink-900/90 p-6">
            <h2 className="font-display text-xl font-bold text-white">
              {mode === 'recipient'
                ? `Compatible Donors for ${selectedLabel} Recipient`
                : `${selectedLabel} Can Donate Red Cells To`}
            </h2>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {activeMatches.map((match) => (
                <span
                  key={match}
                  className="inline-flex items-center gap-1.5 rounded-full bg-vital-teal/20 px-4 py-1.5 font-display text-sm font-bold text-vital-teal ring-1 ring-vital-teal/40"
                >
                  <Check className="h-4 w-4" />
                  {formatBloodGroupLabel(match)}
                </span>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/find-blood"
                className="rounded-full bg-gradient-bridge px-5 py-2.5 text-xs font-bold text-white"
              >
                Search Matching Requests &amp; Donors →
              </Link>
            </div>
          </div>

          {/* Complete 8x8 Matrix */}
          <div className="mt-10 overflow-x-auto">
            <h3 className="mb-3 font-display text-sm font-semibold uppercase tracking-[0.16em] text-white/65">
              Complete 8×8 Red-Cell Transfusion Matrix (Rows: Donor → Columns: Recipient)
            </h3>
            <table className="w-full min-w-[600px] border-collapse text-center text-xs">
              <thead>
                <tr>
                  <th className="border border-white/10 bg-ink-900 p-2.5 text-left text-white/70">
                    Donor \ Recipient
                  </th>
                  {ALL_BLOOD_GROUPS.map((recipient) => (
                    <th
                      key={recipient}
                      className="border border-white/10 bg-ink-900 p-2.5 font-display font-bold text-white"
                    >
                      {formatBloodGroupLabel(recipient)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ALL_BLOOD_GROUPS.map((donor) => (
                  <tr key={donor}>
                    <th className="border border-white/10 bg-ink-900 p-2.5 text-left font-display font-bold text-white">
                      {formatBloodGroupLabel(donor)}
                    </th>
                    {ALL_BLOOD_GROUPS.map((recipient) => {
                      const ok = canDonateBlood(donor, recipient);
                      const highlighted =
                        (mode === 'recipient' && recipient === selectedGroup && ok) ||
                        (mode === 'donor' && donor === selectedGroup && ok);
                      return (
                        <td
                          key={`${donor}-${recipient}`}
                          className={`border border-white/10 p-2 ${
                            highlighted
                              ? 'bg-vital-teal/30 text-white'
                              : ok
                                ? 'bg-vital-teal/10 text-vital-teal'
                                : 'bg-white/[0.02] text-white/25'
                          }`}
                        >
                          {ok ? (
                            <Check className="mx-auto h-4 w-4" aria-label="Compatible" />
                          ) : (
                            <X className="mx-auto h-3.5 w-3.5" aria-label="Incompatible" />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Parallax Donation Timeline */}
      <ParallaxSection theme="bridge" className="border-y border-white/10 py-20">
        <ParallaxAmbientOrbs variant="bridge" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ParallaxLayer speed={-0.06} className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
              <Clock className="h-3.5 w-3.5" />
              Donation Journey
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold">
              Preparation to Recovery Timeline
            </h2>
          </ParallaxLayer>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {PREP_TIMELINE.map((item, idx) => (
              <ParallaxLayer
                key={item.step}
                speed={0.05 + idx * 0.04}
                className="surface-glass rounded-3xl p-6"
              >
                <span className="text-xs font-bold uppercase tracking-wider text-vital-teal">
                  {item.step}
                </span>
                <h3 className="mt-2 font-display text-lg font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-white/80">
                  {item.body}
                </p>
              </ParallaxLayer>
            ))}
          </div>
        </div>
      </ParallaxSection>

      {/* Myths vs Facts */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-vital-teal" />
          <h2 className="font-display text-2xl font-bold text-white">
            Common Blood Donation Myths vs. Facts
          </h2>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {MYTHS.map((entry) => (
            <article
              key={entry.myth}
              className="rounded-3xl border border-white/12 bg-ink-900/80 p-6"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-gratitude-rose">
                Myth
              </p>
              <p className="mt-1 text-sm font-semibold text-white">{entry.myth}</p>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-vital-teal">
                Fact
              </p>
              <p className="mt-1 text-xs leading-relaxed text-white/75">{entry.fact}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
