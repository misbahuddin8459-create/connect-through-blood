import {beforeEach, describe, expect, it, vi} from 'vitest';
import {NextRequest} from 'next/server';

const mockPrisma = vi.hoisted(() => ({
  donor: {
    findMany: vi.fn(),
    create: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
  },
}));

vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}));

import {GET, POST} from '@/app/api/donors/route';
import {PATCH} from '@/app/api/donors/[id]/route';

describe('/api/donors route handlers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists donors filtered by compatibleRecipient, city, and availability', async () => {
    mockPrisma.donor.findMany.mockResolvedValue([
      {
        id: 'donor_1',
        fullName: 'Aarav Kulkarni',
        bloodGroup: 'O_NEG',
        city: 'Mumbai',
        available: true,
      },
    ]);

    const req = new NextRequest(
      'http://localhost/api/donors?compatibleRecipient=A_NEG&city=Mumbai&available=true',
    );
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.donors).toHaveLength(1);
    expect(mockPrisma.donor.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          available: true,
          city: {contains: 'Mumbai'},
          bloodGroup: {in: ['A_NEG', 'O_NEG']},
        }),
      }),
    );
  });

  it('registers a new voluntary donor and returns eligibility metadata', async () => {
    mockPrisma.donor.create.mockResolvedValue({
      id: 'donor_new',
      fullName: 'Neha Joshi',
      bloodGroup: 'B_POS',
      city: 'Pune',
      age: 25,
      weightKg: 58,
      available: true,
    });

    const req = new NextRequest('http://localhost/api/donors', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Neha Joshi',
        bloodGroup: 'B_POS',
        city: 'Pune',
        contactPhone: '+91 98222 10020',
        contactEmail: 'neha@example.org',
        age: 25,
        weightKg: 58,
        lastDonationDate: null,
        available: true,
        verifiedPledge: true,
        notes: 'Available weekends',
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(201);
    expect(body.donor.id).toBe('donor_new');
    expect(body.eligibility.eligible).toBe(true);
  });

  it('toggles donor availability via PATCH /api/donors/[id]', async () => {
    mockPrisma.donor.findUnique.mockResolvedValue({id: 'donor_1', available: true});
    mockPrisma.donor.update.mockResolvedValue({id: 'donor_1', available: false});

    const req = new NextRequest('http://localhost/api/donors/donor_1', {
      method: 'PATCH',
      body: JSON.stringify({available: false}),
    });
    const res = await PATCH(req, {params: Promise.resolve({id: 'donor_1'})});
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.donor.available).toBe(false);
  });

  it('returns 400 on invalid donor registration and 404 on missing donor patch', async () => {
    const badPost = new NextRequest('http://localhost/api/donors', {
      method: 'POST',
      body: JSON.stringify({fullName: ''}),
    });
    expect((await POST(badPost)).status).toBe(400);

    mockPrisma.donor.findUnique.mockResolvedValue(null);
    const missingPatch = new NextRequest('http://localhost/api/donors/missing', {
      method: 'PATCH',
      body: JSON.stringify({available: true}),
    });
    expect(
      (await PATCH(missingPatch, {params: Promise.resolve({id: 'missing'})})).status,
    ).toBe(404);
  });
});
