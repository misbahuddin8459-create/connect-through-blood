import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {BecomeDonorFlow} from '@/components/BecomeDonorFlow';

describe('BecomeDonorFlow eligibility and registration', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('evaluates live donor eligibility and registers a new voluntary donor', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        donor: {
          id: 'donor_new',
          fullName: 'Kabir Shah',
          bloodGroup: 'O_NEG',
          city: 'Ahmedabad',
          available: true,
        },
        eligibility: {
          eligible: true,
          reasons: [],
          daysUntilEligible: 0,
          nextEligibleDate: null,
        },
      }),
    } as Response);

    render(<BecomeDonorFlow initialDonors={[]} />);

    await user.type(screen.getByLabelText(/Full Name/i), 'Kabir Shah');
    await user.selectOptions(screen.getByLabelText(/Blood Group/i), 'O_NEG');
    await user.type(screen.getByLabelText(/City/i), 'Ahmedabad');
    await user.type(screen.getByLabelText(/Phone Number/i), '+91 98250 11223');
    await user.type(screen.getByLabelText(/Email Address/i), 'kabir@example.org');
    await user.click(screen.getByLabelText(/I pledge to donate voluntarily/i));

    await user.click(screen.getByRole('button', {name: /Register as Voluntary Donor/i}));

    await waitFor(() => {
      expect(screen.getByText(/Welcome to the voluntary donor network/i)).toBeInTheDocument();
    });
    expect(fetchSpy).toHaveBeenCalledWith('/api/donors', expect.objectContaining({method: 'POST'}));
  });

  it('shows cooldown warning when weight is under 50 kg', async () => {
    const user = userEvent.setup();
    render(<BecomeDonorFlow initialDonors={[]} />);

    const weightInput = screen.getByLabelText(/Weight \(kg\)/i);
    await user.clear(weightInput);
    await user.type(weightInput, '45');

    expect(screen.getByText(/Minimum body weight/i)).toBeInTheDocument();
  });
});
