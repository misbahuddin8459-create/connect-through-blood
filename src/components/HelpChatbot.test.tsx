import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

const mockUsePathname = vi.hoisted(() => vi.fn(() => '/compatibility'));

vi.mock('next/navigation', () => ({
  usePathname: mockUsePathname,
}));

import {HelpChatbot} from '@/components/HelpChatbot';

describe('HelpChatbot floating drawer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUsePathname.mockReturnValue('/compatibility');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens on launcher click, displays route-specific quick prompts, and closes on Escape', async () => {
    const user = userEvent.setup();
    render(<HelpChatbot />);

    const launcher = screen.getByRole('button', {name: /Open Help Assistant/i});
    await user.click(launcher);

    const dialog = screen.getByRole('dialog', {name: /Connect Through Blood Assistant/i});
    expect(dialog).toBeInTheDocument();
    expect(screen.getByRole('button', {name: /Can O- donate to A\+\?/i})).toBeInTheDocument();
    expect(screen.getByText(/general donor and platform assistance/i)).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(
      screen.queryByRole('dialog', {name: /Connect Through Blood Assistant/i}),
    ).not.toBeInTheDocument();
  });

  it('sends a message to /api/chat and renders the assistant reply and deep links', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        reply: 'Yes — O- red blood cells can safely be donated to a A+ recipient.',
        links: [{label: 'Find A+ Matches', href: '/find-blood'}],
        disclaimer: 'Guidance only.',
        mode: 'deterministic',
      }),
    } as Response);

    render(<HelpChatbot />);
    await user.click(screen.getByRole('button', {name: /Open Help Assistant/i}));

    const input = screen.getByPlaceholderText(/Ask about compatibility, eligibility/i);
    await user.type(input, 'Can O- donate to A+?');
    await user.click(screen.getByRole('button', {name: /Send message/i}));

    await waitFor(() => {
      expect(
        screen.getByText(/Yes — O- red blood cells can safely be donated/i),
      ).toBeInTheDocument();
    });

    expect(screen.getByRole('link', {name: /Find A\+ Matches/i})).toHaveAttribute(
      'href',
      '/find-blood',
    );
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/chat',
      expect.objectContaining({
        method: 'POST',
      }),
    );
  });
});
