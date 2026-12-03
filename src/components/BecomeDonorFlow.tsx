'use client';

import {CheckCircle2, Clock, HeartPulse, ShieldAlert} from 'lucide-react';
import {useMemo, useState, type FormEvent} from 'react';
import {
  ParallaxAmbientOrbs,
  ParallaxLayer,
  ParallaxSection,
} from '@/components/Parallax';
import {
  ALL_BLOOD_GROUPS,
  evaluateDonorEligibility,
  formatBloodGroupLabel,
  type BloodGroupCode,
} from '@/lib/blood';

export interface DonorSummary {
  id: string;
  fullName: string;
  bloodGroup: BloodGroupCode;
  city: string;
  available: boolean;
}

/** Voluntary donor eligibility checker, registration form, and availability toggle board. */
export function BecomeDonorFlow({
  initialDonors,
}: {
  initialDonors: DonorSummary[];
}) {
  const [donors, setDonors] = useState<DonorSummary[]>(initialDonors);
  const [fullName, setFullName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroupCode>('O_POS');
  const [city, setCity] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [age, setAge] = useState('25');
  const [weightKg, setWeightKg] = useState('65');
  const [lastDonationDate, setLastDonationDate] = useState('');
  const [notes, setNotes] = useState('');
  const [verifiedPledge, setVerifiedPledge] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const liveEligibility = useMemo(() => {
    const parsedAge = Number.parseInt(age, 10) || 0;
    const parsedWeight = Number.parseInt(weightKg, 10) || 0;
    const parsedDate = lastDonationDate ? new Date(lastDonationDate) : null;
    return evaluateDonorEligibility({
      age: parsedAge,
      weightKg: parsedWeight,
      lastDonationDate:
        parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null,
    });
  }, [age, weightKg, lastDonationDate]);

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/donors', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          fullName: fullName.trim(),
          bloodGroup,
          city: city.trim(),
          contactPhone: contactPhone.trim(),
          contactEmail: contactEmail.trim(),
          age: Number.parseInt(age, 10),
          weightKg: Number.parseInt(weightKg, 10),
          lastDonationDate: lastDonationDate || null,
          available: liveEligibility.eligible,
          verifiedPledge,
          notes: notes.trim(),
        }),
      });

      const data = (await response.json()) as {
        donor?: DonorSummary;
        error?: string;
      };

      if (!response.ok || !data.donor) {
        throw new Error(data.error ?? 'Could not register donor.');
      }

      setDonors((prev) => [data.donor!, ...prev]);
      setSuccessMessage(
        `Welcome to the voluntary donor network, ${data.donor.fullName}! Your ${formatBloodGroupLabel(data.donor.bloodGroup)} profile is now saved.`,
      );
      setFullName('');
      setCity('');
      setContactPhone('');
      setContactEmail('');
      setNotes('');
      setVerifiedPledge(false);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to save donor profile.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleAvailability(
    donorId: string,
    currentAvailable: boolean,
  ): Promise<void> {
    try {
      const response = await fetch(`/api/donors/${donorId}`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({available: !currentAvailable}),
      });
      if (!response.ok) {
        return;
      }
      const data = (await response.json()) as {donor: DonorSummary};
      setDonors((prev) =>
        prev.map((d) => (d.id === donorId ? {...d, available: data.donor.available} : d)),
      );
    } catch {
      // Ignore transient toggle errors in UI
    }
  }

  return (
    <main className="min-h-screen bg-ink-950">
      <ParallaxSection theme="vital" className="border-b border-white/10 py-16 lg:py-20">
        <ParallaxAmbientOrbs variant="vital" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ParallaxLayer speed={-0.08} className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
              Voluntary Donor Onboarding
            </p>
            <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              Become a Direct Voluntary Donor
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/85">
              One voluntary donation saves families from costly commercial blood
              charges. Verify your 90-day eligibility and join the direct network.
            </p>
          </ParallaxLayer>
        </div>
      </ParallaxSection>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="surface-glass space-y-5 rounded-3xl p-6 sm:p-8"
          >
            <h2 className="font-display text-2xl font-bold text-white">
              Donor Registration &amp; Pledge
            </h2>

            {errorMessage ? (
              <div className="rounded-2xl border border-gratitude-rose/40 bg-crimson-bright/40 px-4 py-3 text-sm text-white">
                {errorMessage}
              </div>
            ) : null}

            {successMessage ? (
              <div
                role="status"
                className="rounded-2xl border border-vital-teal/40 bg-vital-teal/15 px-4 py-3 text-sm font-medium text-white"
              >
                {successMessage}
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80">
                <span>Full Name</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Aarav Kulkarni"
                  className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3.5 text-sm text-white focus:border-vital-teal focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80">
                <span>Blood Group</span>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value as BloodGroupCode)}
                  className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3.5 text-sm text-white focus:border-vital-teal focus:outline-none"
                >
                  {ALL_BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {formatBloodGroupLabel(group)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80">
                <span>City</span>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Mumbai"
                  className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3.5 text-sm text-white focus:border-vital-teal focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80">
                <span>Phone Number</span>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 98..."
                  className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3.5 text-sm text-white focus:border-vital-teal focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80 sm:col-span-2">
                <span>Email Address</span>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="you@example.org"
                  className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3.5 text-sm text-white focus:border-vital-teal focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80">
                <span>Age (18–65)</span>
                <input
                  type="number"
                  min={16}
                  max={75}
                  required
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3.5 text-sm text-white focus:border-vital-teal focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80">
                <span>Weight (kg)</span>
                <input
                  type="number"
                  min={35}
                  max={220}
                  required
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3.5 text-sm text-white focus:border-vital-teal focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80 sm:col-span-2">
                <span>Last Donation Date (Optional)</span>
                <input
                  type="date"
                  value={lastDonationDate}
                  onChange={(e) => setLastDonationDate(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3.5 text-sm text-white focus:border-vital-teal focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80 sm:col-span-2">
                <span>Preferred Hospital Area / Notes</span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Evening availability, neighborhoods you can reach quickly..."
                  className="rounded-xl border border-white/15 bg-ink-900 p-3.5 text-sm text-white focus:border-vital-teal focus:outline-none"
                />
              </label>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs leading-relaxed text-white/85">
              <input
                type="checkbox"
                required
                checked={verifiedPledge}
                onChange={(e) => setVerifiedPledge(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-vital-teal"
              />
              <span>
                I pledge to donate voluntarily with zero payment or fee exchange,
                and only through licensed hospital blood collection units.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-gradient-vital px-6 py-3 text-sm font-bold text-white ring-1 ring-white/25 transition hover:opacity-95 disabled:opacity-50"
            >
              {submitting ? 'Saving Profile...' : 'Register as Voluntary Donor'}
            </button>
          </form>
        </div>

        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-white/12 bg-ink-900/90 p-6">
            <div className="flex items-center gap-2.5">
              <HeartPulse className="h-5 w-5 text-vital-teal" />
              <h2 className="font-display text-lg font-bold text-white">
                Live Eligibility Pre-Check
              </h2>
            </div>

            {liveEligibility.eligible ? (
              <div className="mt-4 rounded-2xl border border-vital-teal/40 bg-vital-teal/10 p-4 text-sm text-white">
                <p className="flex items-center gap-2 font-semibold text-vital-teal">
                  <CheckCircle2 className="h-4 w-4" />
                  Ready to Donate Whole Blood
                </p>
                <p className="mt-1 text-xs text-white/75">
                  Age, body weight, and 90-day recovery window meet standard
                  voluntary eligibility guidelines.
                </p>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-gratitude-rose/40 bg-crimson-bright/30 p-4 text-sm text-white">
                <p className="flex items-center gap-2 font-semibold text-gratitude-rose">
                  <ShieldAlert className="h-4 w-4" />
                  Currently Ineligible / Cooldown Active
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-white/85">
                  {liveEligibility.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-white/12 bg-ink-900/90 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">
                Donor Availability Board
              </h2>
              <Clock className="h-4 w-4 text-white/55" />
            </div>
            <p className="mt-1 text-xs text-white/65">
              Toggle availability whenever you enter or finish a 90-day cooldown.
            </p>
            <ul className="mt-4 space-y-2.5">
              {donors.length > 0 ? (
                donors.slice(0, 6).map((donor) => (
                  <li
                    key={donor.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {donor.fullName}{' '}
                        <span className="ml-1 text-xs font-bold text-vital-teal">
                          ({formatBloodGroupLabel(donor.bloodGroup)})
                        </span>
                      </p>
                      <p className="text-xs text-white/60">{donor.city}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void handleToggleAvailability(donor.id, donor.available)
                      }
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        donor.available
                          ? 'bg-vital-teal/20 text-vital-teal hover:bg-vital-teal/30'
                          : 'bg-white/10 text-white/65 hover:bg-white/15'
                      }`}
                    >
                      {donor.available ? 'Available' : 'In Cooldown'}
                    </button>
                  </li>
                ))
              ) : (
                <li className="text-xs text-white/60">
                  Register on the left to appear in the voluntary donor list.
                </li>
              )}
            </ul>
          </div>
        </aside>
      </section>
    </main>
  );
}
