import {NextRequest, NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {updateRequestStatusSchema} from '@/lib/validators';

interface RouteContext {
  params: Promise<{id: string}>;
}

/** Updates a blood request status (OPEN, MATCHED, or FULFILLED). */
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

  const parsed = updateRequestStatusSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Invalid status value.',
        details: parsed.error.flatten().fieldErrors,
      },
      {status: 400},
    );
  }

  const existing = await prisma.bloodRequest.findUnique({where: {id}});
  if (!existing) {
    return NextResponse.json({error: 'Blood request not found.'}, {status: 404});
  }

  const updated = await prisma.bloodRequest.update({
    where: {id},
    data: {status: parsed.data.status},
  });

  return NextResponse.json({request: updated}, {status: 200});
}
