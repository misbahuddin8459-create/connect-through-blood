import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {AboutCharter} from '@/components/AboutCharter';

describe('AboutCharter zero-fee and safety showcase', () => {
  it('renders cost-elimination breakdown, safety rules, and privacy guarantees', () => {
    render(<AboutCharter />);

    expect(
      screen.getByRole('heading', {name: /Zero-Fee Direct Blood Charter/i}),
    ).toBeInTheDocument();
    expect(screen.getByText(/Commercial Sourcing vs\. Direct Matching/i)).toBeInTheDocument();
    expect(screen.getByText(/Hospital-Only Cross-Matching/i)).toBeInTheDocument();
    expect(screen.getByText(/Consent-Gated Contact Privacy/i)).toBeInTheDocument();
  });
});
