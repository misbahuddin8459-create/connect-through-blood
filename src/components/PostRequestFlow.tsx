'use client';

import Link from 'next/link';
import {ArrowRight, CheckCircle2, ShieldCheck} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {
  ParallaxAmbientOrbs,
  ParallaxLayer,
  ParallaxSection,
} from '@/components/Parallax';
import {
  ALL_BLOOD_GROUPS,
  formatBloodGroupLabel,
  getCompatibleDonorGroups,
  type BloodGroupCode,
} from '@/lib/blood';

/** Structured urgent blood request submission flow with live compatible donor count preview. */
export function PostRequestFlow() {
  const [patientName, setPatientName] = useState('');
  const [requesterName, setRequesterName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroupCode>('O_NEG');
  const [unitsNeeded, setUnitsNeeded] = useState('1');
  const [urgency, setUrgency] = useState<'CRITICAL' | 'URGENT' | 'STANDARD'>('CRITICAL');
  const [hospitalName, setHospitalName] = useState('');
  const [city, setCity] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [consentPublic, setConsentPublic] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createdResult, setCreatedResult] = useState<{
    patientName: string;
    bloodGroup: BloodGroupCode;
    compatibleDonorCount: number;
  } | null>(null);

  const compatibleDonors = getCompatibleDonorGroups(bloodGroup)
    .map(formatBloodGroupLabel)
    .join(', ');

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          patientName: patientName.trim(),
          requesterName: requesterName.trim(),
          bloodGroup,
          unitsNeeded: Number.parseInt(unitsNeeded, 10) || 1,
          urgency,
          hospitalName: hospitalName.trim(),
          city: city.trim(),
          contactPhone: contactPhone.trim(),
          contactEmail: contactEmail.trim(),
          notes: notes.trim(),
          consentPublic,
        }),
      });

      const data = (await response.json()) as {
        request?: {patientName: string; bloodGroup: BloodGroupCode};
        compatibleDonorCount?: number;
        error?: string;
      };

      if (!response.ok || !data.request) {
        throw new Error(data.error ?? 'Failed to publish request.');
      }

      setCreatedResult({
        patientName: data.request.patientName,
        bloodGroup: data.request.bloodGroup,
        compatibleDonorCount: data.compatibleDonorCount ?? 0,
      });
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to submit blood request.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-ink-950">
      <ParallaxSection theme="crimson" className="border-b border-white/10 py-16 lg:py-20">
        <ParallaxAmbientOrbs variant="crimson" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ParallaxLayer speed={-0.08} className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gratitude-rose">
              Urgent Patient Support
            </p>
            <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              Post an Urgent Blood Request
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/85">
              Reach compatible voluntary donors directly without intermediary
              charges. Compatible donor groups for{' '}
              <strong>{formatBloodGroupLabel(bloodGroup)}</strong>:{' '}
              {compatibleDonors}.
            </p>
          </ParallaxLayer>
        </div>
      </ParallaxSection>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {createdResult ? (
          <div
            role="status"
            className="surface-glass space-y-5 rounded-3xl p-8 text-white"
          >
            <p className="inline-flex items-center gap-2 rounded-full bg-vital-teal/20 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-vital-teal">
              <CheckCircle2 className="h-4 w-4" />
              Request Published
            </p>
            <h2 className="font-display text-3xl font-bold">
              Urgent request for {createdResult.patientName} (
              {formatBloodGroupLabel(createdResult.bloodGroup)}) is live
            </h2>
            <p className="text-base text-white/85">
              We found{' '}
              <strong>
                {createdResult.compatibleDonorCount} compatible voluntary donors
              </strong>{' '}
              currently marked available in the network.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/find-blood"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-bridge px-6 py-3 text-sm font-bold text-white"
              >
                <span>View Directory &amp; Donors</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => setCreatedResult(null)}
                className="rounded-full border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Post Another Request
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="surface-glass space-y-5 rounded-3xl p-6 sm:p-8"
          >
            {errorMessage ? (
              <div className="rounded-2xl border border-gratitude-rose/40 bg-crimson-bright/40 px-4 py-3 text-sm text-white">
                {errorMessage}
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80">
                <span>Patient Name</span>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Patient full name"
                  className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3.5 text-sm text-white focus:border-assist-magenta focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80">
                <span>Requester Name &amp; Relation</span>
                <input
                  type="text"
                  required
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  placeholder="e.g. Nikhil Sharma (Son)"
                  className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3.5 text-sm text-white focus:border-assist-magenta focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80">
                <span>Required Blood Group</span>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value as BloodGroupCode)}
                  className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3.5 text-sm text-white focus:border-assist-magenta focus:outline-none"
                >
                  {ALL_BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {formatBloodGroupLabel(group)}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80">
                  <span>Units Needed</span>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    required
                    value={unitsNeeded}
                    onChange={(e) => setUnitsNeeded(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3.5 text-sm text-white focus:border-assist-magenta focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80">
                  <span>Urgency</span>
                  <select
                    value={urgency}
                    onChange={(e) =>
                      setUrgency(e.target.value as 'CRITICAL' | 'URGENT' | 'STANDARD')
                    }
                    className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3 text-sm text-white focus:border-assist-magenta focus:outline-none"
                  >
                    <option value="CRITICAL">Critical</option>
                    <option value="URGENT">Urgent</option>
                    <option value="STANDARD">Standard</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80">
                <span>Hospital Name</span>
                <input
                  type="text"
                  required
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  placeholder="Hospital & ward"
                  className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3.5 text-sm text-white focus:border-assist-magenta focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80">
                <span>City</span>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Mumbai"
                  className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3.5 text-sm text-white focus:border-assist-magenta focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80">
                <span>Contact Phone</span>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 98..."
                  className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3.5 text-sm text-white focus:border-assist-magenta focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80">
                <span>Contact Email</span>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="family@example.org"
                  className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3.5 text-sm text-white focus:border-assist-magenta focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/80 sm:col-span-2">
                <span>Ward / Clinical Coordination Notes</span>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Visiting hours, blood bank counter details, or procedure timing..."
                  className="rounded-xl border border-white/15 bg-ink-900 p-3.5 text-sm text-white focus:border-assist-magenta focus:outline-none"
                />
              </label>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs text-white/85">
              <input
                type="checkbox"
                checked={consentPublic}
                onChange={(e) => setConsentPublic(e.target.checked)}
                className="h-4 w-4 accent-assist-magenta"
              />
              <span>
                Allow verified voluntary responders to reveal my contact number in
                the Find Blood directory.
              </span>
            </label>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="flex items-center gap-1.5 text-xs text-white/65">
                <ShieldCheck className="h-4 w-4 text-vital-teal" />
                Zero-fee peer connection • Hospital screening required
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-gradient-crimson px-8 py-3 text-sm font-bold text-white ring-1 ring-white/25 transition hover:opacity-95 disabled:opacity-50"
              >
                {submitting ? 'Publishing...' : 'Publish Urgent Request'}
              </button>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
