import {NextRequest, NextResponse} from 'next/server';
import {generateHybridChatReply} from '@/lib/chatbot';
import {prisma} from '@/lib/prisma';
import {chatMessageSchema} from '@/lib/validators';

/** Processes help chatbot messages with live database context and hybrid LLM fallback. */
export async function POST(request: NextRequest): Promise<NextResponse> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({error: 'Invalid JSON payload.'}, {status: 400});
  }

  const parsed = chatMessageSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed.',
        details: parsed.error.flatten().fieldErrors,
      },
      {status: 400},
    );
  }

  const [openRequestCount, availableDonorCount, urgentRequests] = await Promise.all([
    prisma.bloodRequest.count({where: {status: {in: ['OPEN', 'MATCHED']}}}),
    prisma.donor.count({where: {available: true}}),
    prisma.bloodRequest.findMany({
      where: {status: {in: ['OPEN', 'MATCHED']}},
      select: {
        id: true,
        bloodGroup: true,
        city: true,
        hospitalName: true,
        urgency: true,
        unitsNeeded: true,
      },
      orderBy: [{urgency: 'asc'}, {createdAt: 'desc'}],
      take: 5,
    }),
  ]);

  const payload = await generateHybridChatReply({
    message: parsed.data.message,
    currentPath: parsed.data.currentPath,
    snapshot: {
      openRequestCount,
      availableDonorCount,
      urgentRequests,
    },
  });

  return NextResponse.json(payload, {status: 200});
}
