import {NextRequest, NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {createMatchSchema} from '@/lib/validators';

/** Records a voluntary donor response to an open blood request inside a transaction. */
export async function POST(request: NextRequest): Promise<NextResponse> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({error: 'Invalid JSON payload.'}, {status: 400});
  }

  const parsed = createMatchSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed.',
        details: parsed.error.flatten().fieldErrors,
      },
      {status: 400},
    );
  }

  const targetRequest = await prisma.bloodRequest.findUnique({
    where: {id: parsed.data.requestId},
  });

  if (!targetRequest) {
    return NextResponse.json({error: 'Blood request not found.'}, {status: 404});
  }

  const result = await prisma.$transaction(async (tx) => {
    const match = await tx.matchResponse.create({
      data: {
        requestId: parsed.data.requestId,
        donorId: parsed.data.donorId ?? null,
        responderName: parsed.data.responderName,
        responderPhone: parsed.data.responderPhone,
        message: parsed.data.message,
      },
    });

    const updatedRequest =
      targetRequest.status === 'OPEN'
        ? await tx.bloodRequest.update({
            where: {id: parsed.data.requestId},
            data: {status: 'MATCHED'},
          })
        : targetRequest;

    return {match, request: updatedRequest};
  });

  return NextResponse.json(result, {status: 201});
}
