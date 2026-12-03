import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';
import {CompatibilityHub} from '@/components/CompatibilityHub';

describe('CompatibilityHub interactive matrix and education timeline', () => {
  it('highlights compatible donors when a recipient blood group is selected', async () => {
    const user = userEvent.setup();
    render(<CompatibilityHub initialGroup="O_NEG" />);

    expect(screen.getByText(/Compatible Donors for O-/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: 'AB+'}));
    expect(screen.getByText(/Compatible Donors for AB\+/i)).toBeInTheDocument();
    expect(screen.getByText(/Universal Red-Cell Recipient/i)).toBeInTheDocument();
  });

  it('switches to donor mode and shows donation preparation steps', async () => {
    const user = userEvent.setup();
    render(<CompatibilityHub initialGroup="O_NEG" />);

    await user.click(screen.getByRole('button', {name: /I am a Donor/i}));
    expect(screen.getByText(/O- Can Donate Red Cells To/i)).toBeInTheDocument();
    expect(screen.getByText(/90-Day Recovery/i)).toBeInTheDocument();
  });
});
