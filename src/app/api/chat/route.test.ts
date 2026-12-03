import {beforeEach, describe, expect, it, vi} from 'vitest';
import {NextRequest} from 'next/server';

const mockPrisma = vi.hoisted(() => ({
  bloodRequest: {
    count: vi.fn(),
    findMany: vi.fn(),
  },
  donor: {
    count: vi.fn(),
  },
}));

vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}));

import {POST} from '@/app/api/chat/route';

describe('/api/chat route handler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.OPENAI_API_KEY;
    delete process.env.GEMINI_API_KEY;
  });

  it('returns an accurate offline response with live database context', async () => {
    mockPrisma.bloodRequest.count.mockResolvedValue(2);
    mockPrisma.donor.count.mockResolvedValue(4);
    mockPrisma.bloodRequest.findMany.mockResolvedValue([
      {
        id: 'req_1',
        bloodGroup: 'O_NEG',
        city: 'Mumbai',
        hospitalName: 'KEM Hospital',
        urgency: 'CRITICAL',
        unitsNeeded: 2,
      },
    ]);

    const req = new NextRequest('http://localhost/api/chat', {
      method: 'POST',
      body: JSON.stringify({
        message: 'How does Connect Through Blood save fees?',
        currentPath: '/about',
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.mode).toBe('deterministic');
    expect(body.reply.toLowerCase()).toContain('zero');
    expect(body.disclaimer).toBeTruthy();
  });

  it('falls back cleanly to deterministic mode if an optional LLM call fails', async () => {
    process.env.OPENAI_API_KEY = 'test-invalid-key';
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(new Error('Network disabled'));

    mockPrisma.bloodRequest.count.mockResolvedValue(1);
    mockPrisma.donor.count.mockResolvedValue(2);
    mockPrisma.bloodRequest.findMany.mockResolvedValue([]);

    const req = new NextRequest('http://localhost/api/chat', {
      method: 'POST',
      body: JSON.stringify({
        message: 'Can O- donate to B+?',
        currentPath: '/compatibility',
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.mode).toBe('deterministic');
    expect(body.reply).toContain('Yes');

    fetchSpy.mockRestore();
  });

  it('returns 400 on empty message', async () => {
    const req = new NextRequest('http://localhost/api/chat', {
      method: 'POST',
      body: JSON.stringify({message: ''}),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
