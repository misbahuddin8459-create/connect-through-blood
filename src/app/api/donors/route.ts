import {Prisma} from '@prisma/client';
import {NextRequest, NextResponse} from 'next/server';
import {
  evaluateDonorEligibility,
  getCompatibleDonorGroups,
  parseBloodGroupInput,
} from '@/lib/blood';
import {prisma} from '@/lib/prisma';
import {createDonorSchema} from '@/lib/validators';

/** Lists voluntary donors with optional bloodGroup, compatibleRecipient, city, and available filters. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const {searchParams} = new URL(request.url);
  const bloodGroupParam = searchParams.get('bloodGroup');
  const compatibleRecipientParam = searchParams.get('compatibleRecipient');
  const cityParam = searchParams.get('city');
  const availableParam = searchParams.get('available');

  const where: Prisma.DonorWhereInput = {};

  if (compatibleRecipientParam) {
    const recipientGroup = parseBloodGroupInput(compatibleRecipientParam);
    if (recipientGroup) {
      where.bloodGroup = {in: getCompatibleDonorGroups(recipientGroup)};
    }
  } else if (bloodGroupParam) {
    const parsedGroup = parseBloodGroupInput(bloodGroupParam);
    if (parsedGroup) {
      where.bloodGroup = parsedGroup;
    }
  }

  if (cityParam && cityParam.trim().length > 0) {
    where.city = {contains: cityParam.trim()};
  }

  if (availableParam === 'true') {
    where.available = true;
  } else if (availableParam === 'false') {
    where.available = false;
  }

  const donors = await prisma.donor.findMany({
    where,
    orderBy: [{available: 'desc'}, {createdAt: 'desc'}],
  });

  return NextResponse.json({donors}, {status: 200});
}

/** Registers a new voluntary blood donor and returns calculated eligibility status. */
export async function POST(request: NextRequest): Promise<NextResponse> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({error: 'Invalid JSON payload.'}, {status: 400});
  }

  const parsed = createDonorSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed.',
        details: parsed.error.flatten().fieldErrors,
      },
      {status: 400},
    );
  }

  const lastDonation = parsed.data.lastDonationDate
    ? new Date(parsed.data.lastDonationDate)
    : null;

  if (lastDonation && Number.isNaN(lastDonation.getTime())) {
    return NextResponse.json(
      {error: 'Invalid last donation date.'},
      {status: 400},
    );
  }

  const eligibility = evaluateDonorEligibility({
    age: parsed.data.age,
    weightKg: parsed.data.weightKg,
    lastDonationDate: lastDonation,
  });

  const donor = await prisma.donor.create({
    data: {
      fullName: parsed.data.fullName,
      bloodGroup: parsed.data.bloodGroup,
      city: parsed.data.city,
      contactPhone: parsed.data.contactPhone,
      contactEmail: parsed.data.contactEmail,
      age: parsed.data.age,
      weightKg: parsed.data.weightKg,
      lastDonationDate: lastDonation,
      available: eligibility.eligible ? parsed.data.available : false,
      verifiedPledge: parsed.data.verifiedPledge,
      notes: parsed.data.notes,
    },
  });

  return NextResponse.json({donor, eligibility}, {status: 201});
}
