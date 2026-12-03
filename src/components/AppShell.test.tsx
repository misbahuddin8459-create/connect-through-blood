import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';

const mockUsePathname = vi.hoisted(() => vi.fn(() => '/find-blood'));

vi.mock('next/navigation', () => ({
  usePathname: mockUsePathname,
}));

import {SiteFooter} from '@/components/SiteFooter';
import {SiteHeader} from '@/components/SiteHeader';

describe('SiteHeader and SiteFooter navigation shell', () => {
  it('renders all 6 core navigation routes and highlights the active route', () => {
    render(<SiteHeader />);

    expect(screen.getAllByRole('link', {name: /Connect Through Blood/i}).length).toBeGreaterThan(0);

    const findBloodLink = screen.getByRole('link', {name: /Find Blood/i});
    expect(findBloodLink).toHaveAttribute('href', '/find-blood');
    expect(findBloodLink).toHaveAttribute('aria-current', 'page');

    expect(screen.getByRole('link', {name: /Become a Donor/i})).toHaveAttribute(
      'href',
      '/become-donor',
    );
    expect(screen.getByRole('link', {name: /Post Request/i})).toHaveAttribute(
      'href',
      '/post-request',
    );
    expect(screen.getByRole('link', {name: /Compatibility/i})).toHaveAttribute(
      'href',
      '/compatibility',
    );
    expect(screen.getByRole('link', {name: /About & Safety/i})).toHaveAttribute(
      'href',
      '/about',
    );
  });

  it('toggles the mobile navigation drawer when menu button is clicked', async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);

    const toggle = screen.getByRole('button', {name: /Toggle navigation menu/i});
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('navigation', {name: /Mobile navigation/i})).toBeInTheDocument();
  });

  it('renders the zero-fee charter in the footer', () => {
    render(<SiteFooter />);
    expect(screen.getByText(/100% Voluntary/i)).toBeInTheDocument();
    expect(screen.getByText(/Zero-Fee Direct Connection/i)).toBeInTheDocument();
  });
});
