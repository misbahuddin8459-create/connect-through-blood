import {Prisma} from '@prisma/client';
import {NextRequest, NextResponse} from 'next/server';
import {
  getCompatibleDonorGroups,
  getCompatibleRecipientGroups,
  parseBloodGroupInput,
} from '@/lib/blood';
import {prisma} from '@/lib/prisma';
import {
  createRequestSchema,
  requestStatusSchema,
  urgencyLevelSchema,
} from '@/lib/validators';

/** Lists blood requests with optional bloodGroup, urgency, status, city, and compatibleFor filters. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const {searchParams} = new URL(request.url);
  const bloodGroupParam = searchParams.get('bloodGroup');
  const compatibleForParam = searchParams.get('compatibleFor');
  const urgencyParam = searchParams.get('urgency');
  const statusParam = searchParams.get('status');
  const cityParam = searchParams.get('city');

  const where: Prisma.BloodRequestWhereInput = {};

  if (compatibleForParam) {
    const donorGroup = parseBloodGroupInput(compatibleForParam);
    if (donorGroup) {
      where.bloodGroup = {in: getCompatibleRecipientGroups(donorGroup)};
    }
  } else if (bloodGroupParam) {
    const parsedGroup = parseBloodGroupInput(bloodGroupParam);
    if (parsedGroup) {
      where.bloodGroup = parsedGroup;
    }
  }

  if (urgencyParam) {
    const parsedUrgency = urgencyLevelSchema.safeParse(urgencyParam.toUpperCase());
    if (parsedUrgency.success) {
      where.urgency = parsedUrgency.data;
    }
  }

  if (statusParam) {
    const parsedStatus = requestStatusSchema.safeParse(statusParam.toUpperCase());
    if (parsedStatus.success) {
      where.status = parsedStatus.data;
    }
  }

  if (cityParam && cityParam.trim().length > 0) {
    where.city = {contains: cityParam.trim()};
  }

  const requests = await prisma.bloodRequest.findMany({
    where,
    include: {
      matches: {
        orderBy: {createdAt: 'desc'},
      },
    },
    orderBy: [{createdAt: 'desc'}],
  });

  return NextResponse.json({requests}, {status: 200});
}

/** Creates a new urgent blood request and reports matching available donor count. */
export async function POST(request: NextRequest): Promise<NextResponse> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({error: 'Invalid JSON payload.'}, {status: 400});
  }

  const parsed = createRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed.',
        details: parsed.error.flatten().fieldErrors,
      },
      {status: 400},
    );
  }

  const created = await prisma.bloodRequest.create({
    data: parsed.data,
  });

  const compatibleDonorGroups = getCompatibleDonorGroups(parsed.data.bloodGroup);
  const compatibleDonorCount = await prisma.donor.count({
    where: {
      available: true,
      bloodGroup: {in: compatibleDonorGroups},
    },
  });

  return NextResponse.json(
    {
      request: created,
      compatibleDonorCount,
    },
    {status: 201},
  );
}
