import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {HomeShowcase, type HomeStats} from '@/components/HomeShowcase';

const SAMPLE_STATS: HomeStats = {
  openRequests: 4,
  availableDonors: 5,
  confirmedMatches: 2,
  urgentRequests: [
    {
      id: 'req_1',
      bloodGroup: 'O_NEG',
      city: 'Mumbai',
      hospitalName: 'KEM Hospital, Parel',
      urgency: 'CRITICAL',
      unitsNeeded: 2,
    },
  ],
};

describe('HomeShowcase landing experience', () => {
  it('renders the hero headline, dual donor/recipient CTAs, and live impact metrics', () => {
    render(<HomeShowcase stats={SAMPLE_STATS} />);

    expect(
      screen.getByRole('heading', {name: /Direct Blood Connection/i}),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', {name: /Find Compatible Blood/i})).toHaveAttribute(
      'href',
      '/find-blood',
    );
    expect(screen.getByRole('link', {name: /Become a Voluntary Donor/i})).toHaveAttribute(
      'href',
      '/become-donor',
    );
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('displays live urgent requests in the ticker and Warm Gratitude stories', () => {
    render(<HomeShowcase stats={SAMPLE_STATS} />);

    expect(screen.getByText(/KEM Hospital, Parel/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Mumbai/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/Zero Intermediary Fees/i)).toBeInTheDocument();
    expect(screen.getByText(/Community Voices/i)).toBeInTheDocument();
  });
});
