import {NextRequest, NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {updateDonorSchema} from '@/lib/validators';

interface RouteContext {
  params: Promise<{id: string}>;
}

/** Toggles a registered donor's current availability flag. */
export async function PATCH(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse> {
  const {id} = await context.params;
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({error: 'Invalid JSON payload.'}, {status: 400});
  }

  const parsed = updateDonorSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed.',
        details: parsed.error.flatten().fieldErrors,
      },
      {status: 400},
    );
  }

  const existing = await prisma.donor.findUnique({where: {id}});
  if (!existing) {
    return NextResponse.json({error: 'Donor not found.'}, {status: 404});
  }

  const donor = await prisma.donor.update({
    where: {id},
    data: {available: parsed.data.available},
  });

  return NextResponse.json({donor}, {status: 200});
}
