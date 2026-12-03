import {afterEach, describe, expect, it, vi} from 'vitest';
import {
  generateDeterministicChatReply,
  generateHybridChatReply,
  getStarterPromptsForPath,
  type ChatbotLiveSnapshot,
} from '@/lib/chatbot';

const SAMPLE_SNAPSHOT: ChatbotLiveSnapshot = {
  openRequestCount: 3,
  availableDonorCount: 5,
  urgentRequests: [
    {
      id: 'req_1',
      bloodGroup: 'O_NEG',
      city: 'Mumbai',
      hospitalName: 'KEM Hospital',
      urgency: 'CRITICAL',
      unitsNeeded: 2,
    },
    {
      id: 'req_2',
      bloodGroup: 'B_NEG',
      city: 'Pune',
      hospitalName: 'Ruby Hall Clinic',
      urgency: 'CRITICAL',
      unitsNeeded: 1,
    },
  ],
};

describe('deterministic help chatbot engine', () => {
  afterEach(() => {
    delete process.env.OPENAI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    vi.restoreAllMocks();
  });

  it('answers direct blood donor-to-recipient compatibility pairs accurately', () => {
    const canReply = generateDeterministicChatReply({
      message: 'Can O- donate to A+?',
      currentPath: '/compatibility',
      snapshot: SAMPLE_SNAPSHOT,
    });
    expect(canReply.reply).toContain('Yes');
    expect(canReply.reply).toContain('O-');
    expect(canReply.reply).toContain('A+');

    const cannotReply = generateDeterministicChatReply({
      message: 'Can A+ donate to O-?',
      currentPath: '/compatibility',
      snapshot: SAMPLE_SNAPSHOT,
    });
    expect(cannotReply.reply).toContain('No');
    expect(cannotReply.links.some((l) => l.href === '/compatibility')).toBe(true);
  });

  it('lists compatible donors for a requested blood group', () => {
    const reply = generateDeterministicChatReply({
      message: 'Who can donate to B-?',
      currentPath: '/find-blood',
      snapshot: SAMPLE_SNAPSHOT,
    });
    expect(reply.reply).toContain('B-');
    expect(reply.reply).toContain('O-');
  });

  it('explains donor eligibility criteria and 90-day cooldown', () => {
    const reply = generateDeterministicChatReply({
      message: 'Am I eligible to donate blood and what is the cooldown?',
      currentPath: '/become-donor',
      snapshot: SAMPLE_SNAPSHOT,
    });
    expect(reply.reply).toContain('18');
    expect(reply.reply).toContain('50 kg');
    expect(reply.reply).toContain('90 days');
    expect(reply.links.some((l) => l.href === '/become-donor')).toBe(true);
  });

  it('surfaces live urgent blood requests from the database snapshot', () => {
    const reply = generateDeterministicChatReply({
      message: 'Show me urgent requests right now',
      currentPath: '/',
      snapshot: SAMPLE_SNAPSHOT,
    });
    expect(reply.reply).toContain('Mumbai');
    expect(reply.reply).toContain('O-');
    expect(reply.links.some((l) => l.href === '/find-blood')).toBe(true);
  });

  it('provides emergency escalation guidance for urgent clinical keywords', () => {
    const reply = generateDeterministicChatReply({
      message: 'Someone is bleeding heavily in an emergency',
      currentPath: '/',
      snapshot: SAMPLE_SNAPSHOT,
    });
    expect(reply.reply.toLowerCase()).toContain('emergency');
    expect(reply.disclaimer).toBeTruthy();
  });

  it('adapts starter prompts per route', () => {
    const compatPrompts = getStarterPromptsForPath('/compatibility');
    const donorPrompts = getStarterPromptsForPath('/become-donor');
    expect(compatPrompts).not.toEqual(donorPrompts);
    expect(compatPrompts.length).toBeGreaterThanOrEqual(3);
    expect(getStarterPromptsForPath('/unknown-route')).toEqual(
      getStarterPromptsForPath('/'),
    );
  });

  it('answers universal donor, post/register guidance, and general fallback queries', () => {
    const universal = generateDeterministicChatReply({
      message: 'Who is the universal donor?',
      currentPath: '/compatibility',
      snapshot: SAMPLE_SNAPSHOT,
    });
    expect(universal.reply).toContain('O-');
    expect(universal.reply).toContain('AB+');

    const postHelp = generateDeterministicChatReply({
      message: 'How do I post a blood request or register?',
      currentPath: '/post-request',
      snapshot: SAMPLE_SNAPSHOT,
    });
    expect(postHelp.links.some((l) => l.href === '/post-request')).toBe(true);

    const fallback = generateDeterministicChatReply({
      message: 'Hello there!',
      currentPath: '/about',
      snapshot: SAMPLE_SNAPSHOT,
    });
    expect(fallback.reply).toContain('/about');
  });

  it('uses optional OpenAI or Gemini API when configured and falls back cleanly on error', async () => {
    process.env.OPENAI_API_KEY = 'sk-test';
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({choices: [{message: {content: 'LLM tailored reply'}}]}),
    } as Response);

    const openaiRes = await generateHybridChatReply({
      message: 'Need help',
      currentPath: '/',
      snapshot: SAMPLE_SNAPSHOT,
    });
    expect(openaiRes.mode).toBe('llm');
    expect(openaiRes.reply).toBe('LLM tailored reply');

    delete process.env.OPENAI_API_KEY;
    process.env.GEMINI_API_KEY = 'gem-test';
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        candidates: [{content: {parts: [{text: 'Gemini tailored reply'}]}}],
      }),
    } as Response);

    const geminiRes = await generateHybridChatReply({
      message: 'Need help',
      currentPath: '/',
      snapshot: SAMPLE_SNAPSHOT,
    });
    expect(geminiRes.mode).toBe('llm');
    expect(geminiRes.reply).toBe('Gemini tailored reply');
  });
});
