import {beforeEach, describe, expect, it, vi} from 'vitest';
import {NextRequest} from 'next/server';

const mockTx = vi.hoisted(() => ({
  matchResponse: {
    create: vi.fn(),
  },
  bloodRequest: {
    update: vi.fn(),
  },
}));

const mockPrisma = vi.hoisted(() => ({
  bloodRequest: {
    findUnique: vi.fn(),
  },
  $transaction: vi.fn(async (cb: (tx: typeof mockTx) => Promise<unknown>) => cb(mockTx)),
}));

vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}));

import {POST} from '@/app/api/matches/route';

describe('/api/matches route handler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('records a donor match response and promotes an OPEN request to MATCHED', async () => {
    mockPrisma.bloodRequest.findUnique.mockResolvedValue({
      id: 'req_1',
      status: 'OPEN',
    });
    mockTx.matchResponse.create.mockResolvedValue({
      id: 'match_1',
      requestId: 'req_1',
      responderName: 'Aarav',
    });
    mockTx.bloodRequest.update.mockResolvedValue({
      id: 'req_1',
      status: 'MATCHED',
    });

    const req = new NextRequest('http://localhost/api/matches', {
      method: 'POST',
      body: JSON.stringify({
        requestId: 'req_1',
        responderName: 'Aarav',
        responderPhone: '+91 98201 44120',
        message: 'I can donate today at 5pm.',
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(201);
    expect(body.match.id).toBe('match_1');
    expect(mockTx.bloodRequest.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {id: 'req_1'},
        data: {status: 'MATCHED'},
      }),
    );
  });

  it('returns 404 if the target blood request does not exist', async () => {
    mockPrisma.bloodRequest.findUnique.mockResolvedValue(null);

    const req = new NextRequest('http://localhost/api/matches', {
      method: 'POST',
      body: JSON.stringify({
        requestId: 'missing',
        responderName: 'Aarav',
        responderPhone: '+91 98201 44120',
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(404);
  });
});
