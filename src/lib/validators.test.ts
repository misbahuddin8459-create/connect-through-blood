import {describe, expect, it} from 'vitest';
import {
  chatMessageSchema,
  createDonorSchema,
  createMatchSchema,
  createRequestSchema,
  updateDonorSchema,
  updateRequestStatusSchema,
} from '@/lib/validators';

describe('validation schemas', () => {
  it('accepts a valid blood request payload', () => {
    const parsed = createRequestSchema.safeParse({
      patientName: 'Riya Verma',
      requesterName: 'Amit Verma',
      bloodGroup: 'O_NEG',
      unitsNeeded: 2,
      urgency: 'CRITICAL',
      hospitalName: 'Fortis Hospital',
      city: 'Mumbai',
      contactPhone: '+91 98200 11223',
      contactEmail: 'amit@example.org',
      notes: 'Urgent pre-op requirement',
      consentPublic: true,
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects invalid blood groups or non-positive unit counts', () => {
    const parsed = createRequestSchema.safeParse({
      patientName: 'Riya',
      requesterName: 'Amit',
      bloodGroup: 'INVALID',
      unitsNeeded: 0,
      urgency: 'URGENT',
      hospitalName: 'H',
      city: 'M',
      contactPhone: '123',
      contactEmail: 'bad-email',
    });
    expect(parsed.success).toBe(false);
  });

  it('validates request status updates', () => {
    expect(updateRequestStatusSchema.safeParse({status: 'FULFILLED'}).success).toBe(true);
    expect(updateRequestStatusSchema.safeParse({status: 'UNKNOWN'}).success).toBe(false);
  });

  it('validates donor registration constraints (age 18-65, weight >= 50)', () => {
    const valid = createDonorSchema.safeParse({
      fullName: 'Karan Mehta',
      bloodGroup: 'A_POS',
      city: 'Pune',
      contactPhone: '+91 98111 22334',
      contactEmail: 'karan@example.org',
      age: 24,
      weightKg: 65,
      lastDonationDate: '2026-06-01',
      available: true,
      verifiedPledge: true,
    });
    expect(valid.success).toBe(true);

    const tooYoung = createDonorSchema.safeParse({
      fullName: 'Minor',
      bloodGroup: 'A_POS',
      city: 'Pune',
      contactPhone: '+91 98111 22334',
      contactEmail: 'minor@example.org',
      age: 16,
      weightKg: 55,
      verifiedPledge: true,
    });
    expect(tooYoung.success).toBe(false);
  });

  it('validates donor availability patch, match response, and chat payloads', () => {
    expect(updateDonorSchema.safeParse({available: false}).success).toBe(true);
    expect(
      createMatchSchema.safeParse({
        requestId: 'req_123',
        responderName: 'Aarav',
        responderPhone: '+91 98201 44120',
        message: 'On my way',
      }).success,
    ).toBe(true);
    expect(
      chatMessageSchema.safeParse({
        message: 'Can O- donate to A+?',
        currentPath: '/compatibility',
      }).success,
    ).toBe(true);
    expect(chatMessageSchema.safeParse({message: '   '}).success).toBe(false);
  });
});
