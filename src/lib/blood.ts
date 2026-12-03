export const ALL_BLOOD_GROUPS = [
  'A_POS',
  'A_NEG',
  'B_POS',
  'B_NEG',
  'AB_POS',
  'AB_NEG',
  'O_POS',
  'O_NEG',
] as const;

export type BloodGroupCode = (typeof ALL_BLOOD_GROUPS)[number];

const BLOOD_GROUP_LABELS: Record<BloodGroupCode, string> = {
  A_POS: 'A+',
  A_NEG: 'A-',
  B_POS: 'B+',
  B_NEG: 'B-',
  AB_POS: 'AB+',
  AB_NEG: 'AB-',
  O_POS: 'O+',
  O_NEG: 'O-',
};

/**
 * Red blood cell donor-to-recipient compatibility map.
 * Keys represent donor blood groups; values list compatible recipient groups.
 */
const RECIPIENTS_BY_DONOR: Record<BloodGroupCode, readonly BloodGroupCode[]> = {
  O_NEG: ['A_POS', 'A_NEG', 'B_POS', 'B_NEG', 'AB_POS', 'AB_NEG', 'O_POS', 'O_NEG'],
  O_POS: ['A_POS', 'B_POS', 'AB_POS', 'O_POS'],
  A_NEG: ['A_POS', 'A_NEG', 'AB_POS', 'AB_NEG'],
  A_POS: ['A_POS', 'AB_POS'],
  B_NEG: ['B_POS', 'B_NEG', 'AB_POS', 'AB_NEG'],
  B_POS: ['B_POS', 'AB_POS'],
  AB_NEG: ['AB_POS', 'AB_NEG'],
  AB_POS: ['AB_POS'],
};

const DONATION_COOLDOWN_DAYS = 90;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface EligibilityInput {
  age: number;
  weightKg: number;
  lastDonationDate: Date | null;
  referenceDate?: Date;
}

export interface EligibilityResult {
  eligible: boolean;
  reasons: string[];
  daysUntilEligible: number;
  nextEligibleDate: string | null;
}

/** Returns true if a donor's red cells can safely transfuse to the recipient. */
export function canDonateBlood(
  donor: BloodGroupCode,
  recipient: BloodGroupCode,
): boolean {
  return RECIPIENTS_BY_DONOR[donor].includes(recipient);
}

/** Returns all donor blood groups compatible with the given recipient. */
export function getCompatibleDonorGroups(
  recipient: BloodGroupCode,
): BloodGroupCode[] {
  return ALL_BLOOD_GROUPS.filter((donor) => canDonateBlood(donor, recipient));
}

/** Returns all recipient blood groups that can receive from the given donor. */
export function getCompatibleRecipientGroups(
  donor: BloodGroupCode,
): BloodGroupCode[] {
  return [...RECIPIENTS_BY_DONOR[donor]];
}

/** Formats an internal blood group enum value (e.g., 'AB_NEG') to 'AB-'. */
export function formatBloodGroupLabel(group: BloodGroupCode): string {
  return BLOOD_GROUP_LABELS[group];
}

/** Parses common user text ('a+', 'AB-', 'O_NEG', 'ab pos') into a BloodGroupCode. */
export function parseBloodGroupInput(raw: string): BloodGroupCode | null {
  const normalized = raw
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '_')
    .replace(/\+/g, '_POS')
    .replace(/-/g, '_NEG');

  if ((ALL_BLOOD_GROUPS as readonly string[]).includes(normalized)) {
    return normalized as BloodGroupCode;
  }

  const labelEntry = Object.entries(BLOOD_GROUP_LABELS).find(
    ([, label]) => label === raw.trim().toUpperCase(),
  );
  return labelEntry ? (labelEntry[0] as BloodGroupCode) : null;
}

/** Evaluates whole-blood donor eligibility including age, weight, and 90-day cooldown. */
export function evaluateDonorEligibility(
  input: EligibilityInput,
): EligibilityResult {
  const reasons: string[] = [];
  const reference = input.referenceDate ?? new Date();

  if (input.age < 18 || input.age > 65) {
    reasons.push('Voluntary donors must be between 18 and 65 years old.');
  }

  if (input.weightKg < 50) {
    reasons.push('Minimum body weight for whole-blood donation is 50 kg.');
  }

  let daysUntilEligible = 0;
  let nextEligibleDate: string | null = null;

  if (input.lastDonationDate) {
    const elapsedMs = reference.getTime() - input.lastDonationDate.getTime();
    const elapsedDays = Math.floor(elapsedMs / MS_PER_DAY);

    if (elapsedDays < DONATION_COOLDOWN_DAYS) {
      daysUntilEligible = DONATION_COOLDOWN_DAYS - Math.max(0, elapsedDays);
      const nextDate = new Date(
        input.lastDonationDate.getTime() + DONATION_COOLDOWN_DAYS * MS_PER_DAY,
      );
      nextEligibleDate = nextDate.toISOString().slice(0, 10);
      reasons.push(
        `Standard 90-day recovery interval applies (${daysUntilEligible} days remaining until ${nextEligibleDate}).`,
      );
    }
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    daysUntilEligible,
    nextEligibleDate,
  };
}
