import {describe, expect, it} from 'vitest';
import {
  ALL_BLOOD_GROUPS,
  canDonateBlood,
  evaluateDonorEligibility,
  formatBloodGroupLabel,
  getCompatibleDonorGroups,
  getCompatibleRecipientGroups,
  parseBloodGroupInput,
} from '@/lib/blood';

describe('ABO/Rh blood compatibility matrix', () => {
  it('defines all 8 standard blood groups', () => {
    expect(ALL_BLOOD_GROUPS).toHaveLength(8);
  });

  it('allows O_NEG to donate red cells to every blood group', () => {
    for (const recipient of ALL_BLOOD_GROUPS) {
      expect(canDonateBlood('O_NEG', recipient)).toBe(true);
    }
    expect(getCompatibleRecipientGroups('O_NEG')).toEqual(ALL_BLOOD_GROUPS);
  });

  it('allows AB_POS to receive red cells from every blood group', () => {
    for (const donor of ALL_BLOOD_GROUPS) {
      expect(canDonateBlood(donor, 'AB_POS')).toBe(true);
    }
    expect(getCompatibleDonorGroups('AB_POS')).toEqual(ALL_BLOOD_GROUPS);
  });

  it('restricts O_NEG recipients strictly to O_NEG donors', () => {
    expect(getCompatibleDonorGroups('O_NEG')).toEqual(['O_NEG']);
  });

  it('prevents Rh-positive donors from donating to Rh-negative recipients', () => {
    expect(canDonateBlood('A_POS', 'A_NEG')).toBe(false);
    expect(canDonateBlood('O_POS', 'O_NEG')).toBe(false);
    expect(canDonateBlood('B_POS', 'AB_NEG')).toBe(false);
  });

  it('matches exact expected compatibility for A_POS and B_NEG', () => {
    expect(getCompatibleDonorGroups('A_POS')).toEqual([
      'A_POS',
      'A_NEG',
      'O_POS',
      'O_NEG',
    ]);
    expect(getCompatibleRecipientGroups('B_NEG')).toEqual([
      'B_POS',
      'B_NEG',
      'AB_POS',
      'AB_NEG',
    ]);
  });

  it('formats and parses human blood group labels reliably', () => {
    expect(formatBloodGroupLabel('AB_NEG')).toBe('AB-');
    expect(formatBloodGroupLabel('O_POS')).toBe('O+');
    expect(parseBloodGroupInput('a+')).toBe('A_POS');
    expect(parseBloodGroupInput('AB-')).toBe('AB_NEG');
    expect(parseBloodGroupInput('O_NEG')).toBe('O_NEG');
    expect(parseBloodGroupInput('XYZ')).toBeNull();
  });
});

describe('donor eligibility and cooldown calculator', () => {
  const referenceDate = new Date('2026-12-03T12:00:00Z');

  it('marks a healthy first-time adult donor as eligible', () => {
    const result = evaluateDonorEligibility({
      age: 26,
      weightKg: 64,
      lastDonationDate: null,
      referenceDate,
    });
    expect(result.eligible).toBe(true);
    expect(result.reasons).toHaveLength(0);
    expect(result.daysUntilEligible).toBe(0);
  });

  it('rejects donors under 18 or over 65 or under 50kg', () => {
    const youngLight = evaluateDonorEligibility({
      age: 17,
      weightKg: 48,
      lastDonationDate: null,
      referenceDate,
    });
    expect(youngLight.eligible).toBe(false);
    expect(youngLight.reasons.length).toBeGreaterThanOrEqual(2);
  });

  it('enforces the 90-day whole-blood donation cooldown', () => {
    const recent = new Date('2026-10-15T12:00:00Z');
    const result = evaluateDonorEligibility({
      age: 30,
      weightKg: 70,
      lastDonationDate: recent,
      referenceDate,
    });
    expect(result.eligible).toBe(false);
    expect(result.daysUntilEligible).toBe(41);
    expect(result.nextEligibleDate).toBe('2027-01-13');
  });

  it('allows donation once 90 days have elapsed', () => {
    const older = new Date('2026-08-20T12:00:00Z');
    const result = evaluateDonorEligibility({
      age: 30,
      weightKg: 70,
      lastDonationDate: older,
      referenceDate,
    });
    expect(result.eligible).toBe(true);
    expect(result.daysUntilEligible).toBe(0);
  });
});
