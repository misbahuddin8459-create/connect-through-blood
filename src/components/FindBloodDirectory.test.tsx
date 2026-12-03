import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {
  FindBloodDirectory,
  type DirectoryDonor,
  type DirectoryRequest,
} from '@/components/FindBloodDirectory';

const SAMPLE_REQUESTS: DirectoryRequest[] = [
  {
    id: 'req_1',
    patientName: 'Kavita Sharma',
    requesterName: 'Nikhil Sharma',
    bloodGroup: 'O_NEG',
    unitsNeeded: 2,
    urgency: 'CRITICAL',
    hospitalName: 'KEM Hospital, Parel',
    city: 'Mumbai',
    contactPhone: '+91 98204 90011',
    contactEmail: 'nikhil@example.org',
    notes: 'Emergency cardiac surgery',
    consentPublic: true,
    status: 'OPEN',
    matches: [],
  },
  {
    id: 'req_2',
    patientName: 'Imran Qureshi',
    requesterName: 'Farah Qureshi',
    bloodGroup: 'A_POS',
    unitsNeeded: 1,
    urgency: 'URGENT',
    hospitalName: 'Ruby Hall Clinic',
    city: 'Pune',
    contactPhone: '+91 98220 31562',
    contactEmail: 'farah@example.org',
    notes: 'ICU Wing B',
    consentPublic: true,
    status: 'OPEN',
    matches: [],
  },
];

const SAMPLE_DONORS: DirectoryDonor[] = [
  {
    id: 'donor_1',
    fullName: 'Aarav Kulkarni',
    bloodGroup: 'O_NEG',
    city: 'Mumbai',
    contactPhone: '+91 98201 44120',
    contactEmail: 'aarav@example.org',
    age: 29,
    weightKg: 72,
    available: true,
    notes: 'Universal donor',
  },
];

describe('FindBloodDirectory interactive workflow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('filters urgent requests by city and blood group and switches to Available Donors tab', async () => {
    const user = userEvent.setup();
    render(
      <FindBloodDirectory
        initialRequests={SAMPLE_REQUESTS}
        initialDonors={SAMPLE_DONORS}
      />,
    );

    expect(screen.getByText(/Kavita Sharma/i)).toBeInTheDocument();
    expect(screen.getByText(/Imran Qureshi/i)).toBeInTheDocument();

    const cityInput = screen.getByPlaceholderText(/Filter by city/i);
    await user.type(cityInput, 'Mumbai');

    expect(screen.getByText(/Kavita Sharma/i)).toBeInTheDocument();
    expect(screen.queryByText(/Imran Qureshi/i)).not.toBeInTheDocument();

    await user.clear(cityInput);
    await user.click(screen.getByRole('tab', {name: /Available Donors/i}));
    expect(screen.getByText(/Aarav Kulkarni/i)).toBeInTheDocument();
  });

  it('keeps contact info hidden until Reveal Contact is clicked, and supports responding and fulfilling', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          match: {
            id: 'match_1',
            requestId: 'req_1',
            responderName: 'Dr. Priya',
            responderPhone: '+91 98000 11111',
            message: 'Arriving in 30 mins',
          },
          request: {...SAMPLE_REQUESTS[0], status: 'MATCHED'},
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          request: {...SAMPLE_REQUESTS[0], status: 'FULFILLED'},
        }),
      } as Response);

    render(
      <FindBloodDirectory
        initialRequests={[SAMPLE_REQUESTS[0]!]}
        initialDonors={SAMPLE_DONORS}
      />,
    );

    expect(screen.queryByText('+91 98204 90011')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /Reveal Contact/i}));
    expect(screen.getByText('+91 98204 90011')).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /Respond as Donor/i}));
    await user.type(screen.getByPlaceholderText(/Your full name/i), 'Dr. Priya');
    await user.type(screen.getByPlaceholderText(/Your phone number/i), '+91 98000 11111');
    await user.click(screen.getByRole('button', {name: /Confirm Match Response/i}));

    await waitFor(() => {
      expect(screen.getByText(/MATCHED/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', {name: /Mark Fulfilled/i}));
    await waitFor(() => {
      expect(screen.getByText('FULFILLED')).toBeInTheDocument();
    });

    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});
