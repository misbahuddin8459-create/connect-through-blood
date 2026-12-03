import {beforeEach, describe, expect, it, vi} from 'vitest';
import {NextRequest} from 'next/server';

const mockPrisma = vi.hoisted(() => ({
  bloodRequest: {
    findMany: vi.fn(),
    create: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
  },
  donor: {
    count: vi.fn(),
  },
}));

vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}));

import {GET, POST} from '@/app/api/requests/route';
import {PATCH} from '@/app/api/requests/[id]/route';

describe('/api/requests route handlers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('filters requests by bloodGroup, urgency, city, and compatibleFor donor group', async () => {
    mockPrisma.bloodRequest.findMany.mockResolvedValue([
      {
        id: 'req_1',
        patientName: 'Kavita',
        bloodGroup: 'A_POS',
        urgency: 'CRITICAL',
        city: 'Mumbai',
        status: 'OPEN',
        matches: [],
      },
    ]);

    const req = new NextRequest(
      'http://localhost/api/requests?urgency=CRITICAL&city=Mumbai&compatibleFor=A_NEG',
    );
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.requests).toHaveLength(1);
    expect(mockPrisma.bloodRequest.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          urgency: 'CRITICAL',
          city: {contains: 'Mumbai'},
          bloodGroup: {in: ['A_POS', 'A_NEG', 'AB_POS', 'AB_NEG']},
        }),
      }),
    );
  });

  it('creates a new blood request and returns compatible available donor count', async () => {
    mockPrisma.bloodRequest.create.mockResolvedValue({
      id: 'req_new',
      patientName: 'Suresh',
      bloodGroup: 'O_NEG',
      unitsNeeded: 2,
      urgency: 'CRITICAL',
      status: 'OPEN',
    });
    mockPrisma.donor.count.mockResolvedValue(3);

    const req = new NextRequest('http://localhost/api/requests', {
      method: 'POST',
      body: JSON.stringify({
        patientName: 'Suresh',
        requesterName: 'Anita',
        bloodGroup: 'O_NEG',
        unitsNeeded: 2,
        urgency: 'CRITICAL',
        hospitalName: 'Lilavati Hospital',
        city: 'Mumbai',
        contactPhone: '+91 98200 55443',
        contactEmail: 'anita@example.org',
        notes: 'Emergency surgery',
        consentPublic: true,
      }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(201);
    expect(body.request.id).toBe('req_new');
    expect(body.compatibleDonorCount).toBe(3);
  });

  it('returns 400 on invalid request creation payload', async () => {
    const req = new NextRequest('http://localhost/api/requests', {
      method: 'POST',
      body: JSON.stringify({patientName: ''}),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('updates blood request status via PATCH /api/requests/[id]', async () => {
    mockPrisma.bloodRequest.findUnique.mockResolvedValue({
      id: 'req_1',
      status: 'OPEN',
    });
    mockPrisma.bloodRequest.update.mockResolvedValue({
      id: 'req_1',
      status: 'FULFILLED',
    });

    const req = new NextRequest('http://localhost/api/requests/req_1', {
      method: 'PATCH',
      body: JSON.stringify({status: 'FULFILLED'}),
    });
    const res = await PATCH(req, {params: Promise.resolve({id: 'req_1'})});
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.request.status).toBe('FULFILLED');
  });

  it('returns 404 when updating a nonexistent request', async () => {
    mockPrisma.bloodRequest.findUnique.mockResolvedValue(null);

    const req = new NextRequest('http://localhost/api/requests/missing', {
      method: 'PATCH',
      body: JSON.stringify({status: 'FULFILLED'}),
    });
    const res = await PATCH(req, {params: Promise.resolve({id: 'missing'})});
    expect(res.status).toBe(404);
  });
});
