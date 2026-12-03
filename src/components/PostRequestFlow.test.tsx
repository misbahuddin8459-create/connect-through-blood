import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {PostRequestFlow} from '@/components/PostRequestFlow';

describe('PostRequestFlow submission and compatible donor preview', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('submits a validated urgent blood request and displays live compatible donor count', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        request: {
          id: 'req_created',
          patientName: 'Maya Patel',
          bloodGroup: 'A_POS',
          unitsNeeded: 2,
          hospitalName: 'Sterling Hospital',
          city: 'Surat',
        },
        compatibleDonorCount: 4,
      }),
    } as Response);

    render(<PostRequestFlow />);

    await user.type(screen.getByLabelText(/Patient Name/i), 'Maya Patel');
    await user.type(screen.getByLabelText(/Requester Name/i), 'Dev Patel');
    await user.selectOptions(screen.getByLabelText(/Required Blood Group/i), 'A_POS');
    await user.type(screen.getByLabelText(/Hospital Name/i), 'Sterling Hospital');
    await user.type(screen.getByLabelText(/City/i), 'Surat');
    await user.type(screen.getByLabelText(/Contact Phone/i), '+91 98251 77889');
    await user.type(screen.getByLabelText(/Contact Email/i), 'dev@example.org');

    await user.click(screen.getByRole('button', {name: /Publish Urgent Request/i}));

    await waitFor(() => {
      expect(screen.getByText(/4 compatible voluntary donors/i)).toBeInTheDocument();
    });
    expect(fetchSpy).toHaveBeenCalledWith('/api/requests', expect.objectContaining({method: 'POST'}));
  });
});
