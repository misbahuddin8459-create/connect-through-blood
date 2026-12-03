'use client';

import Link from 'next/link';
import {
  CheckCircle2,
  Eye,
  HeartHandshake,
  Hospital,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {useMemo, useState, type FormEvent} from 'react';
import {
  ParallaxAmbientOrbs,
  ParallaxLayer,
  ParallaxSection,
} from '@/components/Parallax';
import {
  ALL_BLOOD_GROUPS,
  canDonateBlood,
  formatBloodGroupLabel,
  type BloodGroupCode,
} from '@/lib/blood';

export interface DirectoryMatch {
  id: string;
  responderName: string;
  message: string;
}

export interface DirectoryRequest {
  id: string;
  patientName: string;
  requesterName: string;
  bloodGroup: BloodGroupCode;
  unitsNeeded: number;
  urgency: string;
  hospitalName: string;
  city: string;
  contactPhone: string;
  contactEmail: string;
  notes: string;
  consentPublic: boolean;
  status: string;
  matches: DirectoryMatch[];
}

export interface DirectoryDonor {
  id: string;
  fullName: string;
  bloodGroup: BloodGroupCode;
  city: string;
  contactPhone: string;
  contactEmail: string;
  age: number;
  weightKg: number;
  available: boolean;
  notes: string;
}

/** Interactive multi-criteria directory for matching urgent blood requests and voluntary donors. */
export function FindBloodDirectory({
  initialRequests,
  initialDonors,
}: {
  initialRequests: DirectoryRequest[];
  initialDonors: DirectoryDonor[];
}) {
  const [activeTab, setActiveTab] = useState<'requests' | 'donors'>('requests');
  const [requests, setRequests] = useState<DirectoryRequest[]>(initialRequests);
  const [donors] = useState<DirectoryDonor[]>(initialDonors);

  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [compatibleOnly, setCompatibleOnly] = useState<boolean>(false);
  const [urgencyFilter, setUrgencyFilter] = useState<string>('ALL');
  const [cityFilter, setCityFilter] = useState<string>('');

  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [respondingRequestId, setRespondingRequestId] = useState<string | null>(null);
  const [responderName, setResponderName] = useState('');
  const [responderPhone, setResponderPhone] = useState('');
  const [responderMessage, setResponderMessage] = useState('');
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const filteredRequests = useMemo(() => {
    const cityTerm = cityFilter.trim().toLowerCase();
    return requests.filter((item) => {
      if (cityTerm && !item.city.toLowerCase().includes(cityTerm)) {
        return false;
      }
      if (urgencyFilter !== 'ALL' && item.urgency !== urgencyFilter) {
        return false;
      }
      if (selectedGroup !== 'ALL') {
        const group = selectedGroup as BloodGroupCode;
        if (compatibleOnly) {
          if (!canDonateBlood(group, item.bloodGroup)) {
            return false;
          }
        } else if (item.bloodGroup !== group) {
          return false;
        }
      }
      return true;
    });
  }, [requests, cityFilter, urgencyFilter, selectedGroup, compatibleOnly]);

  const filteredDonors = useMemo(() => {
    const cityTerm = cityFilter.trim().toLowerCase();
    return donors.filter((donor) => {
      if (cityTerm && !donor.city.toLowerCase().includes(cityTerm)) {
        return false;
      }
      if (selectedGroup !== 'ALL') {
        const group = selectedGroup as BloodGroupCode;
        if (compatibleOnly) {
          if (!canDonateBlood(donor.bloodGroup, group)) {
            return false;
          }
        } else if (donor.bloodGroup !== group) {
          return false;
        }
      }
      return true;
    });
  }, [donors, cityFilter, selectedGroup, compatibleOnly]);

  function toggleReveal(id: string): void {
    setRevealedIds((prev) => ({...prev, [id]: !prev[id]}));
  }

  async function handleMatchSubmit(event: FormEvent, requestId: string): Promise<void> {
    event.preventDefault();
    if (!responderName.trim() || !responderPhone.trim()) {
      return;
    }

    setActionBusyId(requestId);
    setFeedbackMessage(null);

    try {
      const response = await fetch('/api/matches', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          requestId,
          responderName: responderName.trim(),
          responderPhone: responderPhone.trim(),
          message: responderMessage.trim(),
        }),
      });
      if (!response.ok) {
        throw new Error('Could not log match');
      }
      const data = (await response.json()) as {
        match: DirectoryMatch;
        request: {status: string};
      };

      setRequests((prev) =>
        prev.map((req) =>
          req.id === requestId
            ? {
                ...req,
                status: data.request.status,
                matches: [data.match, ...req.matches],
              }
            : req,
        ),
      );
      setRespondingRequestId(null);
      setResponderName('');
      setResponderPhone('');
      setResponderMessage('');
      setFeedbackMessage('Match response recorded—thank you for volunteering directly.');
    } catch {
      setFeedbackMessage('Unable to record match right now. Please check inputs and retry.');
    } finally {
      setActionBusyId(null);
    }
  }

  async function handleMarkFulfilled(requestId: string): Promise<void> {
    setActionBusyId(requestId);
    setFeedbackMessage(null);
    try {
      const response = await fetch(`/api/requests/${requestId}`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({status: 'FULFILLED'}),
      });
      if (!response.ok) {
        throw new Error('Could not mark fulfilled');
      }
      const data = (await response.json()) as {request: {status: string}};
      setRequests((prev) =>
        prev.map((req) =>
          req.id === requestId ? {...req, status: data.request.status} : req,
        ),
      );
      setFeedbackMessage('Request marked as FULFILLED.');
    } catch {
      setFeedbackMessage('Unable to update status right now.');
    } finally {
      setActionBusyId(null);
    }
  }

  return (
    <main className="min-h-screen bg-ink-950">
      <ParallaxSection theme="bridge" className="border-b border-white/10 py-16 lg:py-20">
        <ParallaxAmbientOrbs variant="bridge" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ParallaxLayer speed={-0.08} className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
              Live Direct Matching Directory
            </p>
            <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              Find Urgent Requests &amp; Voluntary Donors
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/85">
              Filter by ABO/Rh blood group, compatibility, city, or urgency.
              Contact details stay consent-gated until you confirm intent to connect.
            </p>
          </ParallaxLayer>
        </div>
      </ParallaxSection>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Tabs & Filter Controls */}
        <div className="surface-glass rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div role="tablist" aria-label="Directory view" className="flex gap-2">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'requests'}
                onClick={() => setActiveTab('requests')}
                className={`min-h-[44px] rounded-full px-5 py-2 text-sm font-semibold transition ${
                  activeTab === 'requests'
                    ? 'bg-gradient-crimson text-white ring-1 ring-white/25'
                    : 'bg-white/5 text-white/75 hover:bg-white/10'
                }`}
              >
                Urgent Requests ({filteredRequests.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'donors'}
                onClick={() => setActiveTab('donors')}
                className={`min-h-[44px] rounded-full px-5 py-2 text-sm font-semibold transition ${
                  activeTab === 'donors'
                    ? 'bg-gradient-vital text-white ring-1 ring-white/25'
                    : 'bg-white/5 text-white/75 hover:bg-white/10'
                }`}
              >
                Available Donors ({filteredDonors.length})
              </button>
            </div>

            <Link
              href="/post-request"
              className="rounded-full bg-gradient-assist px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
            >
              + Post Urgent Request
            </Link>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-4">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-white/75">
              <span>Blood Group</span>
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3 text-sm text-white focus:border-bridge-blue focus:outline-none"
              >
                <option value="ALL">All Blood Groups</option>
                {ALL_BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {formatBloodGroupLabel(group)}
                  </option>
                ))}
              </select>
            </label>

            {activeTab === 'requests' ? (
              <label className="flex flex-col gap-1.5 text-xs font-medium text-white/75">
                <span>Urgency</span>
                <select
                  value={urgencyFilter}
                  onChange={(e) => setUrgencyFilter(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-white/15 bg-ink-900 px-3 text-sm text-white focus:border-bridge-blue focus:outline-none"
                >
                  <option value="ALL">All Urgency Levels</option>
                  <option value="CRITICAL">Critical</option>
                  <option value="URGENT">Urgent</option>
                  <option value="STANDARD">Standard</option>
                </select>
              </label>
            ) : (
              <div className="flex items-end pb-2 text-xs text-white/60">
                Showing verified voluntary pledges
              </div>
            )}

            <label className="flex flex-col gap-1.5 text-xs font-medium text-white/75">
              <span>City</span>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-white/45" />
                <input
                  type="text"
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  placeholder="Filter by city..."
                  className="min-h-[44px] w-full rounded-xl border border-white/15 bg-ink-900 pl-9 pr-3 text-sm text-white placeholder:text-white/40 focus:border-bridge-blue focus:outline-none"
                />
              </div>
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 self-end rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-white/85">
              <input
                type="checkbox"
                checked={compatibleOnly}
                onChange={(e) => setCompatibleOnly(e.target.checked)}
                className="h-4 w-4 accent-vital-teal"
              />
              <span>
                {activeTab === 'requests'
                  ? 'Requests my blood group can donate to'
                  : 'Donors compatible with selected group'}
              </span>
            </label>
          </div>
        </div>

        {feedbackMessage ? (
          <div
            role="status"
            className="mt-6 rounded-2xl border border-vital-teal/40 bg-vital-teal/15 px-5 py-3 text-sm font-medium text-white"
          >
            {feedbackMessage}
          </div>
        ) : null}

        {/* Cards Grid */}
        {activeTab === 'requests' ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {filteredRequests.map((req) => {
              const revealed = Boolean(revealedIds[req.id]);
              const isResponding = respondingRequestId === req.id;

              return (
                <article
                  key={req.id}
                  className="flex flex-col justify-between rounded-3xl border border-white/12 bg-ink-900/80 p-6 shadow-xl"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-crimson font-display text-lg font-extrabold text-white ring-1 ring-white/25">
                          {formatBloodGroupLabel(req.bloodGroup)}
                        </span>
                        <div>
                          <h2 className="font-display text-lg font-bold text-white">
                            {req.patientName}
                          </h2>
                          <p className="text-xs text-white/65">
                            Requested by {req.requesterName}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="rounded-full border border-gratitude-rose/40 bg-gratitude-rose/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-gratitude-rose">
                          {req.urgency}
                        </span>
                        <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-white/80">
                          {req.status}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-2 text-sm text-white/80 sm:grid-cols-2">
                      <p className="flex items-center gap-2">
                        <Hospital className="h-4 w-4 text-bridge-violet" />
                        <span>{req.hospitalName}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-vital-teal" />
                        <span>
                          {req.city} • {req.unitsNeeded} unit
                          {req.unitsNeeded > 1 ? 's' : ''}
                        </span>
                      </p>
                    </div>

                    {req.notes ? (
                      <p className="mt-3 rounded-xl bg-white/[0.04] px-3.5 py-2.5 text-xs leading-relaxed text-white/75">
                        {req.notes}
                      </p>
                    ) : null}

                    {revealed ? (
                      <div className="mt-4 rounded-2xl border border-vital-teal/35 bg-vital-teal/10 p-3.5 text-xs text-white">
                        <p className="flex items-center gap-2 font-semibold">
                          <Phone className="h-3.5 w-3.5 text-vital-teal" />
                          <span>{req.contactPhone}</span>
                        </p>
                        <p className="mt-1 text-white/80">{req.contactEmail}</p>
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => toggleReveal(req.id)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>{revealed ? 'Hide Contact' : 'Reveal Contact'}</span>
                      </button>

                      {req.status !== 'FULFILLED' ? (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setRespondingRequestId(isResponding ? null : req.id)
                            }
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-gradient-bridge px-4 py-2 text-xs font-semibold text-white"
                          >
                            <HeartHandshake className="h-3.5 w-3.5" />
                            <span>Respond as Donor</span>
                          </button>

                          <button
                            type="button"
                            disabled={actionBusyId === req.id}
                            onClick={() => void handleMarkFulfilled(req.id)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-vital-teal/40 bg-vital-teal/15 px-4 py-2 text-xs font-semibold text-vital-teal hover:bg-vital-teal/25"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Mark Fulfilled</span>
                          </button>
                        </>
                      ) : null}
                    </div>

                    {isResponding ? (
                      <form
                        onSubmit={(e) => void handleMatchSubmit(e, req.id)}
                        className="mt-4 space-y-2.5 rounded-2xl border border-white/15 bg-ink-950/80 p-4"
                      >
                        <p className="text-xs font-semibold text-white">
                          Confirm voluntary direct response
                        </p>
                        <input
                          type="text"
                          required
                          value={responderName}
                          onChange={(e) => setResponderName(e.target.value)}
                          placeholder="Your full name"
                          className="min-h-[40px] w-full rounded-xl border border-white/15 bg-white/5 px-3 text-xs text-white placeholder:text-white/45"
                        />
                        <input
                          type="text"
                          required
                          value={responderPhone}
                          onChange={(e) => setResponderPhone(e.target.value)}
                          placeholder="Your phone number"
                          className="min-h-[40px] w-full rounded-xl border border-white/15 bg-white/5 px-3 text-xs text-white placeholder:text-white/45"
                        />
                        <input
                          type="text"
                          value={responderMessage}
                          onChange={(e) => setResponderMessage(e.target.value)}
                          placeholder="Optional arrival time or note..."
                          className="min-h-[40px] w-full rounded-xl border border-white/15 bg-white/5 px-3 text-xs text-white placeholder:text-white/45"
                        />
                        <button
                          type="submit"
                          disabled={actionBusyId === req.id}
                          className="min-h-[40px] rounded-full bg-gradient-assist px-5 py-2 text-xs font-bold text-white"
                        >
                          Confirm Match Response
                        </button>
                      </form>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredDonors.map((donor) => {
              const revealed = Boolean(revealedIds[donor.id]);
              return (
                <article
                  key={donor.id}
                  className="flex flex-col justify-between rounded-3xl border border-white/12 bg-ink-900/80 p-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-vital font-display text-base font-extrabold text-white">
                          {formatBloodGroupLabel(donor.bloodGroup)}
                        </span>
                        <div>
                          <h2 className="font-display text-base font-bold text-white">
                            {donor.fullName}
                          </h2>
                          <p className="text-xs text-white/65">{donor.city}</p>
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          donor.available
                            ? 'bg-vital-teal/20 text-vital-teal'
                            : 'bg-white/10 text-white/60'
                        }`}
                      >
                        {donor.available ? 'Available' : 'In Cooldown'}
                      </span>
                    </div>

                    <p className="mt-4 flex items-center gap-1.5 text-xs text-white/75">
                      <ShieldCheck className="h-4 w-4 text-vital-teal" />
                      Verified Voluntary Zero-Fee Pledge
                    </p>

                    {donor.notes ? (
                      <p className="mt-3 text-xs leading-relaxed text-white/70">
                        {donor.notes}
                      </p>
                    ) : null}

                    {revealed ? (
                      <div className="mt-4 rounded-2xl border border-vital-teal/35 bg-vital-teal/10 p-3 text-xs text-white">
                        <p className="font-semibold">{donor.contactPhone}</p>
                        <p className="mt-1 text-white/80">{donor.contactEmail}</p>
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-4">
                    <button
                      type="button"
                      onClick={() => toggleReveal(donor.id)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{revealed ? 'Hide Contact' : 'Reveal Contact'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
